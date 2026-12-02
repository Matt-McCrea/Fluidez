// Conversations: which forms of the verbs of a turn are right. A reply that uses a verb of the models in a tense, mood or person that neither a model
// nor a right reply (y) has is refused: "compro" where the turn is about last Friday, "quiere" after me molesta que.
// checks(turn, y, engine) -> [{type:'verbOk', inf, ok:[folded forms], fut, label}]; desk/es/lang.js runs them (function verbOk).
'use strict';
const TN = { preterito: 'the preterite (what happened)', imperfecto: 'the imperfect (how things were)', presente: 'the present', presubj: 'the subjunctive', futuro: 'the future', condicional: 'the conditional (would)', impsubj: 'the past subjunctive', imperativo: 'the command form', impneg: 'the negative command' };
const PN = { yo: 'I', 'tú': 'you (tú)', 'él/ella': 'he, she or usted', usted: 'usted', nosotros: 'we', ellos: 'they', ustedes: 'they, you all' };
const SKIP = /^(?:haber|valer|soler|decir|deber|acabar|quedar|parecer|caer|creer|saber|gustar|encantar|doler|importar|interesar|provocar|faltar|bastar)$/;   // decir: digo, dime and me dice come in every talk; the others have their own lines
const BIG = /^(?:ser|estar|tener|ir|hacer|querer|poder|venir|dar|ver|poner|pasar|llegar|salir|llamar|mirar|oír|esperar|perdonar|disculpar)$/;   // in every talk: only another tense of the same person is wrong
const SOFTPAST = /^(?:ser|estar|tener|querer|poder|conocer|vivir|haber|ir|trabajar|hacer|pasar|parecer)$/;   // fue muy bueno, era muy bueno: both are said
/* the word that asks for the subjunctive: quiero que limpies, ojalá venga, no uses (up to four words before) */
const TRIG = /^(?:quiero|quieres|quiere|queremos|quieren|quería|quisiera|necesito|necesita|necesitamos|espero|esperamos|prefiero|pido|pide|pidió|pidieron|dudo|para|sin|alegra|molesta|gusta|gustaría|encanta|encantaría|pena|tristeza|importante|mejor|recomiendo|aconsejo|propongo|hasta)$/;
function ctx(w, i) {
  for (let k = i - 1; k >= Math.max(0, i - 4); k--) {
    if (/^(?:ojalá|quizás?)$/.test(w[k])) return w[k];
    if (w[k] === 'que') { const p = w[k - 1] || '', q = w[k - 2] || ''; return TRIG.test(p) || (p === 'de' && /^(?:antes|alegro|alegra|miedo|ganas)$/.test(q)) || (p === 'creo' && q === 'no') || (p === 'bien' && q === 'parece') ? 'que' : ''; }
    if (w[k] === 'no' && w.slice(k + 1, i).every(x => /^(?:me|te|lo|la|le|les|los|las|nos)$/.test(x))) return 'no';
  }
  return '';
}
const RARE = /^(?:vendar|comar|pasear|cerrar se|criar|salar|fundar)$/;   // vendemos is a form of vendar too
const base = i => i.replace(/se$/, '');
/* nouns of the desk's word list: la casa, la cocina, la cuenta are no verbs */
let NOUNS = null;
function nouns() {
  if (NOUNS) return NOUNS; const fs = require('fs'), vm = require('vm'), R = require('path').resolve(__dirname, '../..') + '/', W = {}; W.window = W; vm.createContext(W);
  try { ['data/verbs.js', 'js/lib.bundle.js', 'js/engine.js', 'desk/es/data/words.js', 'desk/es/proof.js'].forEach(f => vm.runInContext(fs.readFileSync(R + f, 'utf8'), W)); W.EsProof.build(); NOUNS = Object.assign({}, W.EsProof._.NOUN); } catch (e) { NOUNS = {}; }
  'ayuda multa compra venta llamada cuenta casa cocina corto corta cortos cortas llena lleno llenas llenos mamá papá ánimo vuelta salida entrada espera visita charla duda queja nota prueba carga cena comida bebida pregunta respuesta firma marca pinta'.split(' ').forEach(w => { NOUNS[w] = 1; });
  return NOUNS;
}
function readings(E, w) { return E.analyzeToken(w).filter(a => a.person !== 'vosotros'); }
function toks(s) { return String(s).toLowerCase().split(/[^\p{L}]+/u).filter(Boolean); }
const fold = (E, w) => E.deaccent(w.toLowerCase());
function formsOf(E, inf) { const v = E.verbByInf(inf) || E.verbByInf(inf + 'se'), out = []; if (!v) return out; ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'presubj', 'impsubj', 'imperativo'].forEach(t => { E.conjugate(v, t).forEach((f, i) => { const p = E.personsFor(t)[i]; if (f && !/vosotr/.test(p)) out.push({ f: fold(E, f.split(' ').pop()), raw: f.split(' ').pop(), t: t, p: p }); }); }); return out; }
const person = p => (p === 'usted' ? 'él/ella' : p === 'ustedes' ? 'ellos' : p);
function checks(t, y, E) {
  const by = {}, infs = new Set(); let fut = false;
  /* compramos, abrimos: past when the turn is about the past. quiera, esté: the subjunctive after que and the like, a command elsewhere */
  const all0 = t.accept.concat(y).map(x => toks(x).map(w => readings(E, w).filter(a => a.accentExact)));
  const count = T => all0.reduce((n, l) => n + l.filter(r => r.length && r.every(a => a.tense === T)).length, 0);
  const past = count('preterito') > count('presente') || /\b(?:went|bought|sold|opened|worked|did|was|were|had|came|left|found|said|told|ate|made|arrived|happened|started|stopped|looked|wrote|gave|drank|paid)\b/i.test(t.intent || '') && count('presente') <= count('preterito') * 2;
  const clear = (r, w, i) => {
    const has = T => r.some(a => a.tense === T);
    if (has('presente') && has('preterito')) r = r.filter(a => a.tense !== (past ? 'presente' : 'preterito') || a.person !== 'nosotros');
    if (has('presubj') && has('imperativo')) { const b4 = w.slice(Math.max(0, i - 5), i), sub = b4.some(k => /^(?:que|ojalá|cuando|hasta|quizás?|aunque|donde)$/.test(k)) || b4.slice(-3).includes('no'); r = r.filter(a => a.tense !== (sub ? 'imperativo' : 'presubj')); }
    if (has('presente') && has('imperativo')) { if (i > 0 && !/^(?:y|por|favor|luego|después|primero|entonces|no)$/.test(w[i - 1])) r = r.filter(a => a.tense !== 'imperativo' || !r.some(b => b.tense === 'presente' && b.person === 'él/ella')); }
    return r;
  };
  const eat = (x, model) => String(x).split(/[.?!¿¡;:]+/).forEach(part => eat1(part, model));
  const eat1 = (x, model) => { const w = toks(x), raw = String(x).split(/[^\p{L}]+/u).filter(Boolean);
    w.forEach((k, i) => {
      if (/^(?:voy|vas|va|vamos|van|iba|iban|íbamos)$/.test(k) && w[i + 1] === 'a' && /[aeií]r(?:me|te|se|lo|la|le|nos|los|las|les)*$/.test(w[i + 2] || '')) { infs.add(base(w[i + 2].replace(/(?:me|te|se|lo|la|le|nos|los|las|les)+$/, ''))); fut = true; }
      if (/^(?:hace|hacía)$/.test(k) && /^(?:un|una|dos|tres|cuatro|cinco|diez|poco|mucho|rato|tiempo|años|\d+|más|menos|como|casi|muchos|muchas|unos|unas)$/.test(w[i + 1] || '')) return;
      const okOnly = () => { readings(E, k).forEach(a => { (by[base(a.inf)] = by[base(a.inf)] || { ok: new Set(), rd: [], n: 0 }).ok.add(fold(E, k)); }); };   // said as a noun or a name: not wrong as a verb either
      if (i > 0 && /^\p{Lu}/u.test(raw[i] || '')) return okOnly();   // a name: Tomás is no form of tomar
      if ((nouns()[k] || /s$/.test(k) && nouns()[k.slice(0, -1)]) && !/^(?:me|te|se|lo|le|nos|les|no|yo|tú|él|ella|usted|nosotros|ellos|ustedes|que|y)$/.test(w[i - 1] || '') || /^(?:corto|corta|cortos|cortas|lleno|llena|llenos|llenas)$/.test(k)) return okOnly();   // la casa, la cocina, audio corto
      let r = readings(E, k).filter(a => a.accentExact); if (!r.length) { readings(E, k).forEach(a => { (by[base(a.inf)] = by[base(a.inf)] || { ok: new Set(), rd: [], n: 0 }).ok.add(fold(E, k)); }); return; }   // mamá, ánimo, seria: no form of a verb as written, and not wrong either r = clear(r, w, i); if (/^(?:el|un|una|mi|mis|tu|tus|su|sus|este|esta|ese|esa|estos|estas|otro|otra|mucho|mucha|poco|poca|buen|mal|más|cada|todo|todos|tanto|demasiado|nuestro|nuestra|del|al|de|con|sin|por|en|para)$/.test(w[i - 1] || '')) return;
      r = r.filter(a => !RARE.test(a.inf)); if (!r.length) return; const ls = [...new Set(r.map(a => base(a.inf)))]; if (ls.length > 1) { ls.forEach(l => { (by[l] = by[l] || { ok: new Set(), rd: [], n: 0 }).ok.add(fold(E, k)); }); return; }
      if (/^(?:nombre|cuenta|cuentas|calle|parte|mesa|sal|sobre|entre|para|como|nada|ayuda|llamada|venta|compra|casa|cosa|trabajo|fin|lado|vale|café|tinto|pena|pan|baja|bajo|cerca|mandado|dentro|cargo|ajusta|este|bueno|junto|seguro)$/.test(k) && !/^(?:me|te|se|lo|la|le|nos|no|yo|y|que)$/.test(w[i - 1] || '')) return;
      const b = by[ls[0]] = by[ls[0]] || { ok: new Set(), rd: [], n: 0 }; b.ok.add(fold(E, k)); if (model) b.n++; r.forEach(a => b.rd.push({ t: a.tense, p: person(a.person), m: model }));
      { const c = ctx(w, i); if (c) (r.every(a => /^(?:presubj|impsubj)$/.test(a.tense)) ? (b.ctx = b.ctx || new Set()) : (b.ind = b.ind || new Set())).add(c); }
    }); };
  t.accept.forEach(x => eat(x, true)); y.forEach(x => eat(x, false));
  const out = [];
  Object.keys(by).forEach(inf => {
    const b = by[inf]; if (!b.n || SKIP.test(inf) || !b.rd.length) return; const all = formsOf(E, inf); if (!all.length) return;
    const ts = new Set(b.rd.map(r => r.t)), tp = new Set(b.rd.map(r => r.t + '|' + r.p)), ps = new Set(b.rd.map(r => r.p)), has = (a, p) => tp.has(a + '|' + p);
    const future = ts.has('futuro') || infs.has(inf), usted = t.require.some(r => /usted/.test(r.label || ''));
    const good = (T, P) => { P = person(P);
      const tt = T === 'impneg' ? 'presubj' : T, same = p => has(tt, p);
      if (same(P)) return true;
      if (P === 'nosotros' && same('yo') || P === 'yo' && same('nosotros')) return true;                         // I or we
      if (!usted && (P === 'tú' && same('él/ella') || P === 'él/ella' && same('tú'))) return true;
      if ((T === 'presubj' || T === 'imperativo') && (has('imperativo', P) || has('presubj', P) || (P === 'tú' || P === 'él/ella') && ts.has('imperativo'))) return true;
      if (T === 'presente' && (ts.has('imperativo') && (P === 'tú' || P === 'él/ella') || has('futuro', P) || future && ps.has(P))) return true;
      if (T === 'imperativo' && ts.has('presente') && has('presente', P) && /^(?:él\/ella|tú)$/.test(P)) return true;
      if (T === 'futuro' && (future || has('presente', P))) return true;
      if (T === 'condicional' && (has('presente', P) && /^(?:poder|querer|deber|tener)$/.test(inf) || has('condicional', P) || has('imperfecto', P) && /^(?:querer|poder|deber)$/.test(inf) || has('impsubj', P) && /^(?:querer|poder|deber)$/.test(inf))) return true;
      if (T === 'imperfecto' && (has('preterito', P) && SOFTPAST.test(inf) || has('condicional', P) && /^(?:querer|poder|deber)$/.test(inf) || has('presente', P) && /^querer$/.test(inf))) return true;
      if (T === 'preterito' && has('imperfecto', P) && SOFTPAST.test(inf)) return true;
      if (T === 'impsubj' && inf === 'querer') return true;
      if (T === 'presente' && has('condicional', P) && /^(?:poder|querer|deber)$/.test(inf)) return true;
      return false; };
    const ok = new Set(b.ok), bad = []; all.forEach(x => { if (good(x.t, x.p)) ok.add(x.f); });
    all.forEach(x => { if (ok.has(x.f) || bad.includes(x.f)) return; if (BIG.test(inf) && !(ps.has(person(x.p)) && !ts.has(x.t))) return; bad.push(x.f); });
    if (!bad.length) return;
    const cnt = {}; b.rd.filter(r => r.m).forEach(r => { cnt[r.t + '|' + r.p] = (cnt[r.t + '|' + r.p] || 0) + 1; }); const top = Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p])[0].split('|');
    out.push({ type: 'verbOk', inf: inf, ok: [...ok].sort(), bad: BIG.test(inf) ? bad.sort() : undefined, fut: future || ts.has('presente') || ts.has('futuro') || ts.has('condicional') || ts.has('imperativo') || ts.has('presubj') || ts.has('impsubj') || ts.has('imperfecto') ? 1 : 0, label: inf + ' in ' + (TN[top[0]] || 'the right tense') + (PN[top[1]] ? ', for ' + PN[top[1]] : '') });
    if (!BIG.test(inf)) delete out[out.length - 1].bad;
    if (b.ctx && b.ind) b.ind.forEach(c => b.ctx.delete(c));   // creo que es, qué bueno que escribe: both moods are said here
    if (b.ctx && b.ctx.size) out[out.length - 1].sub = { ctx: [...b.ctx], ok: [...new Set(all.filter(x => /^(?:presubj|impsubj)$/.test(x.t)).map(x => x.f))].filter(f => ok.has(f)).sort() };   // after que, only the subjunctive
  });
  return out;
}
module.exports = { TRIG, checks, formsOf };
