/* DESK Spanish adapter: Desk.lang for Latin American (Colombian) Spanish.
 * index.html sets Desk.lang = window.ES_LANG after the core has loaded.
 * Reuses the old app's engine, checker and the LIB bundle (match, search, gloss). No network, no AI. */
(function () {
  'use strict';
  var E = window.ENGINE, CH = window.Checker;
  function LIB() { return window.LIB || {}; }

  /* ---- text helpers ---- */
  function fold(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-̂̄-ͯ]/g, '').normalize('NFC')
      .replace(/ü/g, 'u').replace(/[¿?¡!.,;:"“”«»()…]/g, '').replace(/\s+/g, ' ').trim();
  }
  function expand(x) {
    var M = LIB().match;
    try { var l = M && M.expandAccept ? M.expandAccept(String(x)) : null; if (l && l.length) return l; } catch (e) { /* a plain string */ }
    return [String(x)];
  }
  function strip(x) { return expand(x)[0]; }
  function words(text) {
    var out = [], re = /[\p{L}\p{M}]+/gu, m; text = String(text || '');
    while ((m = re.exec(text))) out.push({ w: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length });
    return out;
  }

  /* ---- grading ---- */
  var PERSON_EN = { yo: 'I', 'tú': 'you (tú)', 'él/ella': 'he, she, you (usted)', nosotros: 'we', vosotros: 'you all (vosotros)', ellos: 'they, you all (ustedes)', usted: 'you (usted)', ustedes: 'you all (ustedes)' };
  function tenseName(k) { var s = LIB().search; return s && s.tenseShort ? s.tenseShort(k) : k; }
  function readings(w) {
    var s = LIB().search, out = [];
    try { (E.analyzeToken(w) || []).forEach(function (a) { if (a.accentExact) out.push(a); }); } catch (e) { /* none */ }
    return out;
  }
  function isWordAsTyped(w) {      // is this spelling, accents and all, itself a real form or word?
    var p = window.EsProof; if (p && p.known) return p.known(w);
    return readings(w).length > 0;
  }
  function gradeWord(given, list) {
    var r = CH.checkExact(given, list, {});
    if (r.pass) return { ok: true, near: false, note: '' };
    var g = String(given).trim().toLowerCase();
    if (r.near) {
      /* right but for the accents. hablo and habló are different forms, so that is wrong; cancion for canción is only the accent. */
      var exactSame = list.some(function (a) { return String(a).trim().toLowerCase() === g; });
      if (!exactSame && isWordAsTyped(g)) return { ok: false, near: false, note: '"' + given.trim() + '" is a different form from the one asked for. The accent changes the word. Look again.' };
      var want = list.filter(function (a) { return E.deaccent(String(a).toLowerCase()) === E.deaccent(g); })[0] || list[0];
      return { ok: true, near: true, note: (Desk.dot || String)('Right, but mind the accent: ' + want) };
    }
    /* right verb, wrong form: say what the typed form is */
    var typed = readings(g), want0 = readings(String(list[0]).trim().toLowerCase());
    if (typed.length && want0.length && typed.some(function (t) { return want0.some(function (w) { return w.inf === t.inf; }); })) {
      var t0 = typed[0];
      return { ok: false, near: false, note: 'Right verb, other form: "' + given.trim() + '" is ' + tenseName(t0.tense).toLowerCase() + ', ' + (PERSON_EN[t0.person] || t0.person) + '.' };
    }
    return { ok: false, near: false, note: '' };
  }
  /* an item can have hundreds of right forms: only those that share most words with the answer are compared */
  function nearest(given, list) {
    if (list.length <= 30) return list;
    var bag = function (s) { var o = Object.create(null); fold(s).split(' ').forEach(function (w) { o[w] = (o[w] || 0) + 1; }); return o; }, g = bag(given), n = fold(given).split(' ').length;
    return list.map(function (f, i) { var b = bag(f), c = 0, m = 0; for (var w in b) { m += b[w]; c += Math.min(b[w], g[w] || 0); } return [f, c * 2 - m - n, i]; })
      .sort(function (x, y) { return y[1] - x[1] || x[2] - y[2]; }).slice(0, 30).map(function (x) { return x[0]; });
  }
  function grade0(given, it) {
    it = it || {}; given = String(given == null ? '' : given);
    var x = it.x == null ? '' : String(it.x), alts = it.alts || [], M = LIB().match;
    var plain = expand(x).concat(alts.reduce(function (a, p) { return a.concat(expand(p)); }, []));
    var single = plain.every(function (p) { return !/\s/.test(String(p).replace(/^[¿¡]+|[?!.¡¿]+$/g, '').trim()); });
    if (single || !M || !M.matchTranslation) { var one = gradeWord(given, plain); return !one.ok && single && oneSame(given, plain) ? { ok: true, near: false, note: '' } : one; }
    var res, en = cueOf(it.en), match = function (g, forms) { return M.matchTranslation(g, { es: forms[0], en: en, accept: forms.slice(1) }, { accents: 'lenient' }); };
    var exact = function (s) { return String(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }, gx = exact(given);
    if (gx && plain.some(function (p) { return exact(p) === gx; })) return { ok: true, near: false, note: '' };
    plain = nearest(given, plain);
    try { res = match(given, plain); } catch (e) { return gradeWord(given, plain); }
    var say = function (h) { return hintText(String(h || '').replace(/\*([^*]+)\*/g, '"$1"')); };
    if (!res.pass) res = another(given, plain, it.en || '', match) || res;
    if (res.pass) return { ok: true, near: !!res.near, note: say(res.note || (res.near && res.hint ? res.hint : '')) };
    return { ok: false, near: false, note: say(res.hint) };
  }

  /* ---- the same thing said another way ----
   * A closed hand list of pairs that are right in the same place, with the same gender. Both sides are brought to one form and
   * compared again, so grammar is still checked in full. No look-up by meaning: lo is not le, vez is not tiempo.
   * Pairs that change the gender of the noun (cuarto and habitación, plata and dinero) are the matcher's (lib/match/synonyms.ts). */
  function wrx(src) { return new RegExp('(?<![\\p{L}])(?:' + src + ')(?![\\p{L}])', 'giu'); }
  var DAYS = 'semana|mes|año|lunes|martes|miércoles|jueves|viernes|sábado|domingo|verano|fin de semana';
  var SAME = [
    [wrx('acá'), 'aquí'], [wrx('(?<!más )allá(?! (?:él|ella|ellos|ellas|usted|ustedes|tú))'), 'allí'],
    [wrx('aún(?! así)'), 'todavía'], [wrx('de pronto'), 'de repente'], [wrx('(?<!desde )(?<!hasta )luego de'), 'después de'],
    [wrx('(da|dé|daba|daría|dio) lo mismo'), '$1 igual'],
    [wrx('departamento(s?)'), 'apartamento$1'], [wrx('droguería(s?)'), 'farmacia$1'], [wrx('autobús'), 'bus'], [wrx('autobuses'), 'buses'],
    [wrx('(?:auto|automóvil|coche)'), 'carro'], [wrx('(?:autos|automóviles|coches)'), 'carros'], [wrx('cabello'), 'pelo'], [wrx('cabellos'), 'pelos'], [wrx('sueldo(s?)'), 'salario$1'],
    [wrx('enter([oa]s?)'), 'complet$1'], [wrx('sólo'), 'solo'], [wrx('chau'), 'chao'], [wrx('porfa'), 'por favor'], [wrx('ud\\.?'), 'usted'], [wrx('uds\\.?'), 'ustedes'],
    [wrx('en la (mañana|tarde|noche)'), 'por la $1'], [wrx('ayer por la noche'), 'anoche'], [wrx('cada día(?! (?:más|menos|mejor|peor|que))'), 'todos los días'],
    [wrx('(el|la) próxim[oa] (' + DAYS + ')'), '$1 $2 que viene'], [wrx('(el|la) (' + DAYS + ') (?:próxim[oa]|entrante)'), '$1 $2 que viene'],
    [wrx('me alegro( mucho)? de'), 'me alegra$1'], [wrx('me alegré( mucho)? de'), 'me alegró$1'], [wrx('te alegras( mucho)? de'), 'te alegra$1'], [wrx('se alegra( mucho)? de'), 'le alegra$1'], [wrx('nos alegramos( mucho)? de'), 'nos alegra$1'], [wrx('me alegraba( mucho)? de'), 'me alegraba$1']
  ];
  /* creo que, pienso que and me parece que are all "I think"; ¿podría? and ¿puede? are both "could you" (where the cue says polite, podría may stand for puede and not the other way round) */
  var THINK = { pienso: 'creo', piensas: 'crees', piensa: 'cree', pensamos: 'creemos', piensan: 'creen', pensaba: 'creía', pensabas: 'creías', pensábamos: 'creíamos', pensaban: 'creían', 'pensé': 'creí', pensaste: 'creíste', 'pensó': 'creyó', pensaron: 'creyeron' };
  var SEEM_HEAD = /^(?:pero|y|e|o|ni|que|porque|pues|aunque|si|sí|no|cuando|como|entonces|también|tampoco|ya|hoy|ahora|siempre|todavía|bueno|claro|bien|verdad|opinión)$/i;
  var SEEM = { me: 'creo', te: 'crees', le: 'cree', nos: 'creemos', les: 'creen' };
  var COULD = { 'podría': 'puede', 'podrías': 'puedes', 'podrían': 'pueden', 'podríamos': 'podemos', pudiera: 'puede', pudieras: 'puedes', pudieran: 'pueden' };
  var DRIVE = null;
  function driveForms() {            // conducir and manejar, form for form
    if (DRIVE) return DRIVE; DRIVE = Object.create(null);
    var P = window.EsProof; if (!P) return DRIVE; P.build(); var F = P._.FORMS, to = {};
    Object.keys(F).forEach(function (w) { F[w].forEach(function (r) { if (r[2] === 'manejar' && /^man/.test(w)) to[r[0] + r[1]] = w; }); });
    Object.keys(F).forEach(function (w) { F[w].forEach(function (r) { if (r[2] === 'conducir' && /^cond/.test(w) && to[r[0] + r[1]]) DRIVE[w] = to[r[0] + r[1]]; }); });
    DRIVE.conducir = 'manejar'; return DRIVE;
  }
  var LINKS = /^(?:estar|ponerse|poner|andar|seguir|parecer|quedar|quedarse)$/, DEG = /^(?:muy|tan|más|bien|poco|un|algo|demasiado|todo|toda|medio|bastante|súper)$/;
  function same(text, en, model) {
    var s = String(text).replace(/[¡!]/g, ' ').replace(/\s+/g, ' ').trim(), P = window.EsProof, D = driveForms();
    SAME.forEach(function (p) { s = s.replace(p[0], p[1]); });
    s = s.replace(/\p{L}+/gu, function (w) { return D[w.toLowerCase()] || w; });
    /* enojado, bravo, enfadado: the mood of a person, after estar and the like */
    s = s.replace(wrx('(\\p{L}+)((?: \\p{L}+){0,2}) (?:enojad|enfadad)([oa]s?)'), function (m, v, mid, end) {
      var ws = mid.trim() ? mid.trim().split(' ') : [];
      for (var k = -1; k < ws.length; k++) { var w = k < 0 ? v : ws[k]; if ((/^(?:ponerse|poniéndose)$/i.test(w) || readings(w).some(function (r) { return LINKS.test(r.inf); })) && ws.slice(k + 1).every(function (x) { return DEG.test(x.toLowerCase()); })) return v + mid + ' brav' + end; }
      return m;
    });
    /* en la casa is en casa, unless a word goes on to say which house */
    s = s.replace(wrx('(en|a|para) la casa'), function (m, pr, at, all) {
      var after = /^\s+(\p{L}+)/u.exec(String(all).slice(at + m.length)), w = after ? after[1].toLowerCase() : '';
      if (w === 'que' || w === 'donde' || (w && P && (P._.ADJ[w] || /^\p{Lu}/u.test(after[1])))) return m;
      return pr + ' casa';
    });
    if (!en || /\b(?:think|thinks|thought|believe|believes|believed|reckon|guess)\b/i.test(en)) {
      /* a mi hermana le parece que is mi hermana cree que; mi hermana le parece que is not Spanish and stays as it is */
      s = s.replace(wrx('((?:\\p{L}+ ){0,6})(me|te|le|nos|les) parece que'), function (m, pre, c) {
        var ws = pre.trim() ? pre.trim().split(' ') : [], k = ws.length; while (k > 0 && !SEEM_HEAD.test(ws[k - 1])) k--;
        var head = ws.slice(0, k), np = ws.slice(k), v = SEEM[c.toLowerCase()] + ' que';
        if (np.length && /^al?$/i.test(np[0])) np = /^(?:mí|ti|nosotros|nosotras)$/i.test(np[1] || '') ? [] : (/^al$/i.test(np[0]) ? ['el'] : []).concat(np.slice(1)); else if (np.length) return m;
        return head.concat(np, v).join(' ');
      });
      s = s.replace(wrx('(' + Object.keys(THINK).join('|') + ') que'), function (m, v) { return THINK[v.toLowerCase()] + ' que'; });
      s = s.replace(wrx('(?:yo creo|tú crees|nosotros creemos)'), function (m) { return m.split(' ')[1]; });
    }
    /* to usted and ustedes, invitar, saludar, felicitar and the like take le(s) or lo(s): both are taught */
    if (!en || /\byou\b/i.test(en)) s = s.replace(wrx('(l[eo]s?) ((?:invit|salud|felicit|atend|atiend|ayud|esper|contact|molest|llam)\\p{L}+)'), function (m, p, v) { return (/s$/i.test(p) ? 'los ' : 'lo ') + v; });
    if (s.indexOf('?') >= 0 && !(model && /\(formal\)/.test(en)) && (!en || /\b(?:can|could) (?:you|i|we|he|she|they)\b/i.test(en))) s = s.replace(wrx(Object.keys(COULD).join('|')), function (m) { return COULD[m.toLowerCase()]; });
    if (en && /\b(?:only|just)\b/i.test(en) && !/\balone\b|\bown\b|\bsel(?:f|ves)\b/i.test(en)) s = s.replace(wrx('solamente|únicamente'), 'solo');
    return s;
  }
  /* por favor may stand first, last or between pauses: taken out on both sides when both have it */
  function noPlease(s) { return s.replace(/[,;]?\s*(?<!\p{L})por favor(?!\p{L})\s*[,;]?/giu, ' ').replace(/\s+([?.!,])/g, '$1').replace(/([¿¡])\s+/g, '$1').replace(/\s+/g, ' ').trim(); }
  var PLEASE = /(?<!\p{L})por favor(?!\p{L})/iu;
  function pleaseEdge(s) { var t = fold(s); return /^(?:(?:hola|perdon|disculpe|disculpa|oye|oiga|bueno|si|no|y|un momento|senora|senor|ay) )?por favor\b/.test(t) || /\bpor favor(?: (?:senor|senora|senorita|profe|profesor|profesora))?$/.test(t) || /[,;]\s*por favor\s*[,;]/i.test(s); }
  /* a subject pronoun before its verb, in any clause, when the verb agrees and the English (if we have it) names that person */
  var SUBJ = { yo: ['yo'], 'tú': ['tú'], 'él': ['él/ella'], ella: ['él/ella'], usted: ['él/ella', 'usted'], nosotros: ['nosotros'], nosotras: ['nosotros'], ellos: ['ellos'], ellas: ['ellos'], ustedes: ['ellos', 'ustedes'] };
  var SUBJ_EN = { yo: /\b(?:i|i'm|i'd|i'll|i've)\b/i, 'tú': /\byou\b|\byou'/i, usted: /\byou\b|\byou'/i, ustedes: /\byou\b|\byou'/i, 'él': /\bhe\b|\bhe'/i, ella: /\bshe\b|\bshe'/i, nosotros: /\bwe\b|\bwe'/i, nosotras: /\bwe\b|\bwe'/i, ellos: /\bthey\b|\bthey'/i, ellas: /\bthey\b|\bthey'/i };
  function optionalSubjects(text, en) {
    var ws = words(text), out = [];
    ws.forEach(function (t, i) {
      var per = Object.prototype.hasOwnProperty.call(SUBJ, t.w) ? SUBJ[t.w] : null; if (!per) return;
      var pv = ws[i - 1]; if (pv && /^(?:a|de|en|con|por|para|sin|entre|según|hasta|como|y|e|o|u|ni|excepto|salvo|incluso|contra|sobre)$/.test(pv.w) && !/[,.;:]/.test(text.slice(pv.end, t.start))) return;
      if (en && !SUBJ_EN[t.w].test(en)) return;
      var j = i + 1, n = 0; while (ws[j] && n < 4 && /^(?:no|nunca|ya|siempre|también|tampoco|todavía|me|te|se|lo|la|le|nos|los|las|les)$/.test(ws[j].w)) { j++; n++; }
      if (!ws[j] || /[,.;:?!]/.test(text.slice(t.end, ws[j].start))) return;
      var ok = readings(ws[j].w).some(function (r) { return per.indexOf(r.person) >= 0 || (t.w === 'yo' && r.person === 'él/ella' && /^(?:imperfecto|condicional|presubj|impsubj|plusc|condperf|perfsubj)$/.test(r.tense)); });
      if (ok) out.push(t);
    });
    return out;
  }
  function cut(text, ts) { var s = text; ts.slice().sort(function (a, b) { return b.start - a.start; }).forEach(function (t) { s = s.slice(0, t.start) + s.slice(t.end).replace(/^\s+/, ''); }); return s; }
  /* the English cue in the matcher's terms: who is spoken to; the other brackets say nothing about the Spanish */
  function cueOf(en) {
    return String(en || '').replace(/\(([^)]*)\)/g, function (m, t) {
      if (/\bto (?:a|your|my) (?:good |close )?(?:friend|brother|sister|partner|child|kid|son|daughter|mother|father|mom|mum|dad|cousin|classmate)\b|\binformal\b/i.test(t)) return '(informal)';
      if (/\bformal\b|\bpolite\b|\busted\b|\bstranger\b|\bwaiter\b|\bcustomer\b|\bboss\b|\bclient\b/i.test(t)) return '(formal)';
      if (/\bplural\b|\bgroup\b|\byou all\b|\baudience\b|\bustedes\b|\bseveral people\b/i.test(t)) return '(plural)';
      return '';
    }).replace(/\s+/g, ' ').trim();
  }
  function another(given, models, en, match) {
    var cue = cueOf(en), keep = /\(with /i.test(en), g = keep ? given : same(given, cue), ms = keep ? models : models.map(function (m) { return same(m, cue, true); });   // (with regalar): that word is asked for
    var need = ms.filter(function (m) { return PLEASE.test(m); });
    if (need.length) { if (!PLEASE.test(g) || !pleaseEdge(g)) { ms = ms.filter(function (m) { return !PLEASE.test(m); }); if (!ms.length) return null; } else { g = noPlease(g); ms = need.map(noPlease); } }
    ms = ms.filter(function (m, i) { return m && ms.indexOf(m) === i; }); if (!ms.length) return null;
    var tries = [g], subs = optionalSubjects(g, cue).slice(0, 3), n = 1 << subs.length;
    for (var k = 1; k < n; k++) tries.push(cut(g, subs.filter(function (t, i) { return k & (1 << i); })));
    for (var i = 0; i < tries.length; i++) { var r; try { r = match(tries[i], ms); } catch (e) { r = null; } if (r && r.pass) return r; }
    return null;
  }
  /* single words: the same place, the same gender, nothing else */
  var ONE = { 'acá': 'aquí', 'aún': 'todavía', 'autobús': 'bus', departamento: 'apartamento', auto: 'carro' };
  function oneSame(given, list) {
    var f = function (w) { w = String(w).trim().toLowerCase().replace(/[.!?¡¿]/g, ''); return ONE[w] || w; }, g = f(given);
    return list.some(function (m) { return f(m) === g; });
  }
  /* what the matcher says of a miss: a word that differs is not proved wrong */
  function hintText(h) {
    var m = /^We had a different word where you wrote "?([^"]*?)"?\.?$/.exec(h);
    if (m) return isWordAsTyped(m[1].toLowerCase()) ? 'The model has another word where you wrote "' + m[1] + '". Yours may be right too.' : h;
    m = /^Check the article: (agua|águila|alma|arma|área|aula|hacha|hambre|ala|asma|ancla|arpa|ave) is masculine/.exec(h); if (m) return 'Check the article: ' + m[1] + ' is feminine, but takes el or un right before it.';
    m = /^There's an extra word: (.*?)\.?$/.exec(h); if (m) return 'The model does not have ' + m[1] + '.';
    return h;
  }
  /* a missing ñ is a typing slip like a missing accent: accepted with a note that names it, unless the plain spelling is itself another word */
  function grade(given, it) {
    var r = grade0(given, it); if (r.ok) return r;
    it = it || {}; var model = [it.x].concat(it.alts || []).reduce(function (a, p) { return a.concat(expand(p)); }, []).join(' ');
    var mw = words(model).filter(function (w) { return /ñ/.test(w.w); }); if (!mw.length) return r;
    var nf = function (w) { return fold(w).replace(/ñ/g, 'n'); }, fixedWords = [];
    var fixed = String(given).replace(/[\p{L}\p{M}]+/gu, function (w) {
      var lw = w.toLowerCase(); if (/ñ/.test(lw) || isWordAsTyped(lw)) return w;
      var m = mw.filter(function (x) { return nf(x.w) === nf(lw); })[0]; if (!m) return w;
      fixedWords.push(m.w); return w[0] !== lw[0] ? m.w[0].toUpperCase() + m.w.slice(1) : m.w;
    });
    if (!fixedWords.length) return r;
    var r2 = grade0(fixed, it); if (!r2.ok) return r;
    return { ok: true, near: true, note: 'Right, but mind the \u00f1: ' + fixedWords.filter(function (w, i, a) { return a.indexOf(w) === i; }).join(', ').replace(/[.]+$/, '') + '.' };
  }

  /* ---- hints for a wrong typed line (used by the lesson page) ---- */
  var KIND = {};
  [['an article', 'el la los las un una unos unas'], ['a preposition', 'a de en con por para sin sobre entre hasta desde hacia al del'], ['a small pronoun', 'me te se lo le les nos os'], ['the word "que"', 'que'], ['a negative', 'no nunca'], ['a linking word', 'y e o u pero'], ['a possessive', 'mi tu su mis tus sus']].forEach(function (k) { k[1].split(' ').forEach(function (w) { if (!KIND[w]) KIND[w] = k[0]; }); });
  function smallKind(w) { return KIND[fold(w)] || ''; }
  function isVerb(w) {
    if (window.EsProof) window.EsProof.build(); var P = window.EsProof && window.EsProof._, x = String(w).toLowerCase().replace(/[¿?¡!.,;:"“”«»()]/g, '');
    return !!(P && P.FORMS[x] && !P.NOUN[x] && !P.ADJ[x]);
  }

  /* ---- look-up ---- */
  var entries = null;
  function entryList() {
    if (entries) return entries;
    entries = [];
    (window.VOCAB || []).forEach(function (v) { if (v.es && v.en) entries.push({ es: [v.es], en: [v.en], x: v.es, enT: v.en }); });
    (window.IDIOMS || []).forEach(function (v) { if (v.es && v.en) entries.push({ es: [v.es], en: [v.en], x: v.es, enT: v.en, phrase: true }); });
    var wr = window.WORD_RANK || {};
    (wr.words || []).forEach(function (v) { if (v.es && v.en) entries.push({ es: [v.es], en: [v.en], x: v.es, enT: v.en }); });
    (wr.phrases || []).forEach(function (v) { if (v.es && v.en) entries.push({ es: [v.es], en: [v.en], x: v.es, enT: v.en, phrase: true }); });
    (window.VERBS || []).forEach(function (v) { if (v.inf && v.en) entries.push({ es: [v.inf], en: [v.en], x: v.inf, enT: v.en, verb: v }); });
    (window.DICT_EXTRA || []).forEach(function (v, i) { entries.push({ es: [v.x], en: [v.en], x: v.x, enT: v.en, note: v.note || '', extra: 1 }); });
    return entries;
  }
  var T_SHOW = { gerundio: 'presente', participio: 'presente', infinitivo: 'presente' };
  function verbTable(inf, tense) {
    var S = LIB().search; if (!S || !tense) return null; tense = T_SHOW[tense] || tense;
    var cells = []; try { cells = S.cellsFor(inf, tense); } catch (e) { /* not in the engine's own list */ }
    if (!cells.length) { var v = window.ESLookup.build().verb[inf]; cells = v ? cj(v, tense) : []; }
    if (!cells.length) return null;
    return { head: [tenseName(tense), ''], rows: S.shownPersons(tense).map(function (p) { return [p.label, cells[p.idx] || '']; }).filter(function (r) { return r[1]; }) };
  }
  function card(c) { var o = { x: c.x, en: c.en, info: c.info || '' }, tb = c.verb && verbTable(c.verb, c.tense || 'presente'); if (tb) o.table = tb; return o; }
  /* lookup(q): a word clicked in a text gets only its own cards; a word typed in the search box also finds English meanings */
  function lookup(q, o) {
    q = String(q || '').trim().replace(/^[¿¡"“«(]+|[?!.,;:"”»)]+$/g, ''); if (!q) return [];
    var ev = window.event, el = ev && ev.target && ev.target.closest ? ev.target.closest('.w') : null, clicked = (o && o.word) || !!el;
    if (el && fold(el.textContent) === fold(q)) q = el.textContent.trim();
    var out = [], seen = {}, single = !/\s/.test(q), K = window.ESLookup;
    var own = single ? K.cards(q).map(card) : K.phrase(q).map(card);
    own.forEach(function (c) { out.push(c); seen[K.bare(c.x)] = 1; });
    if (clicked) return out;
    /* exact meanings first, then whole words, never letters inside words */
    var nq = fold(q).replace(/^to /, ''), scored = [];
    if (nq.length > 1) entryList().forEach(function (e) {
      var raw = String(e.enT).toLowerCase(), list = raw.replace(/\([^)]*\)/g, '').split(/[;,/]/).map(function (t) { return fold(t).replace(/^(to|a|an|the) /, ''); }), es = fold(e.x).replace(/^(el|la|los|las|un|una) /, ''), sc = 0;
      if (es === nq) sc = 120; else if (list[0] === nq) sc = 100; else if (list.indexOf(nq) >= 0) sc = 90; else if (!own.length && (' ' + fold(raw) + ' ').indexOf(' ' + nq + ' ') >= 0) sc = 45 - Math.min(30, raw.length / 3); else if ((' ' + es + ' ').indexOf(' ' + nq + ' ') >= 0) sc = 40 - Math.min(30, es.length / 2); else if (!own.length && nq.length > 3 && es.indexOf(nq) === 0) sc = 20 - Math.min(15, es.length - nq.length);
      if (sc > 0) scored.push({ s: sc + (e.phrase ? -3 : 0), e: e });
    });
    scored.sort(function (x, y) { return y.s - x.s; });
    for (var i = 0; i < scored.length && out.length < 12; i++) {
      var f = scored[i].e, k = K.bare(f.x);
      if (seen[k] || (f.verb && seen[f.verb.inf])) continue; seen[k] = 1;
      var isAdj = (window.VOCAB_ADJECTIVES || []).indexOf(f.x) >= 0;
      out.push(card({ x: isAdj ? k : f.x, en: f.enT, info: f.note || (isAdj ? 'adjective' : /^(el|un) /i.test(f.x) ? 'masculine noun' : (/^(la|una) /i.test(f.x) ? 'feminine noun' : (f.phrase ? 'phrase' : (f.verb ? 'verb' : '')))), verb: f.verb ? f.verb.inf : '' }));
    }
    return out.slice(0, 12);
  }

  /* ---- conversations: is a verb of the models used in a right tense, mood and person? (tools/es-scenes/forms.js) ----
   * c.inf in a form that is not in c.ok (or that is in c.bad) is wrong, unless the reply also has a right form of it. A word that is also a noun, or a form of another verb, says nothing. */
  var V_DET = /^(?:el|un|una|mi|mis|tu|tus|su|sus|este|esta|ese|esa|estos|estas|otro|otra|mucho|mucha|poco|poca|buen|mal|más|cada|algún|ningún|todo|todos|tanto|demasiado|gran|primer|nuestro|nuestra|del|al|de|con|sin|por|en|para)$/;
  var V_NOUN = /^(?:compra|cuenta|cuentas|venta|ventas|pregunta|preguntas|llamada|visita|cena|busca|marca|firma|duda|espera|queja|charla|ayuda|nota|prueba|carga|mesa|firmas|compras|dudas|notas|trabajos?|regalos?|almuerzos?|desayunos?|pagos?|cambios?|arreglos?|abrazos?|viajes?|bailes?|corte|cortes|pan|plan|planes|cocina|cierre|cerca|lado|salida|fin)$/;
  var V_TRIG = /^(?:quiero|quieres|quiere|queremos|quieren|quería|quisiera|necesito|necesita|necesitamos|espero|esperamos|prefiero|pido|pide|pidió|pidieron|dudo|para|sin|alegra|molesta|gusta|gustaría|encanta|encantaría|pena|tristeza|importante|mejor|recomiendo|aconsejo|propongo|hasta)$/;
  function inCtx(ws, i, list, text) {
    for (var k = i - 1; k >= Math.max(0, i - 4); k--) {
      var w = ws[k].w, p = k > 0 ? ws[k - 1].w : '', q = k > 1 ? ws[k - 2].w : ''; if (/[.?!¿¡;:]/.test(text.slice(ws[k].end, ws[k + 1].start))) return false;
      if (/^(?:ojalá|quizás?)$/.test(w)) return list.indexOf(w) >= 0;
      if (w === 'que') return list.indexOf('que') >= 0 && (V_TRIG.test(p) || (p === 'de' && /^(?:antes|alegro|alegra|miedo|ganas)$/.test(q)) || (p === 'creo' && q === 'no') || (p === 'bien' && q === 'parece'));
      if (w === 'no' && ws.slice(k + 1, i).every(function (x) { return /^(?:me|te|lo|la|le|les|los|las|nos)$/.test(x.w); })) return list.indexOf('no') >= 0;
    }
    return false;
  }
  function verbOk(c, text) {
    var ws = words(text), ok = {}, bad = c.bad ? {} : null, wrong = false, right = false, inf = c.inf, bare = function (i) { return String(i).replace(/se$/, ''); };
    c.ok.forEach(function (f) { ok[f] = 1; }); (c.bad || []).forEach(function (f) { bad[f] = 1; });
    ws.forEach(function (t, i) {
      var r = E.analyzeToken(t.w), f = E.deaccent(t.w), pv = ws[i - 1] ? ws[i - 1].w : '', n1 = ws[i + 1] ? ws[i + 1].w : '', n2 = ws[i + 2] ? ws[i + 2].w : '';
      if (/^(?:voy|vas|va|vamos|van)$/.test(t.w) && n1 === 'a' && /[aeií]r(?:me|te|se|lo|la|le|nos|los|las|les)*$/.test(n2)) {
        var ni = E.deaccent(n2).replace(/(?:me|te|se|lo|la|le|nos|los|las|les)+$/, ''); if (ni === E.deaccent(inf)) { if (c.fut) right = true; else wrong = true; }
        return;
      }
      if (/^(?:hace|hacía)$/.test(t.w) && /^(?:un|una|dos|tres|cuatro|cinco|diez|poco|mucho|rato|tiempo|años|más|menos|como|casi|muchos|muchas|unos|unas)$/.test(n1)) return;
      r = r.filter(function (a) { return a.inf !== 'vendar'; }); if (!r.length) return; var mine = r.filter(function (a) { return bare(a.inf) === inf; }); if (!mine.length) return;
      if (ok[f] && c.sub && c.sub.ok.indexOf(f) < 0 && inCtx(ws, i, c.sub.ctx, text)) { wrong = true; return; }   // quiero que limpias
      if (ok[f]) { right = true; return; }
      if (mine.length < r.length) { if (r.some(function (a) { return a.accentExact && bare(a.inf) !== inf; }) || !mine.some(function (a) { return a.accentExact; })) return; }
      if (/^(?:es que|o sea|sea|vea|mira|mire|oye|oiga|perdona|perdone|disculpa|disculpe|espera|espere|vaya|digamos)$/.test(t.w) || (t.w === 'es' && n1 === 'que') || (V_DET.test(pv) && !/^(?:que|y|no)$/.test(pv)) || (/^(?:la|las|los)$/.test(pv) && V_NOUN.test(t.w))) return;
      if (bad && !bad[f]) return;
      wrong = true;
    });
    return right || !wrong;
  }

  /* ---- writing checks ---- */
  function check(c, text) {
    if (c.type === 'question') return { pass: /[¿?]/.test(text), detail: '' };
    if (c.type === 'verbOk') { try { return { pass: verbOk(c, text), detail: '' }; } catch (e) { return { pass: true, detail: '' }; } }
    try {
      var r = CH.evaluate(c, E.analyzeSentence(String(text || '')), String(text || ''));
      return { pass: !!r.pass, detail: String(r.detail || '').replace(/<[^>]+>/g, '') };
    } catch (e) { return { pass: true, detail: '' }; }
  }

  /* ---- who speaks: the names that open a story line, to a voice ---- */
  var F = 'Vale Mariana Gloria Lucía Clemencia Eulalia Fabiola Camila Beatriz Nelly Señora Ana_Rita Mujer Leonor Vendedora Empleada Paola Jenny Luz_Dary Enfermera Pilar Doña_Marta Abuela Marta Mamá Chica Operadora Señorita Profesora Amiga Rosa Begoña Secretaria Presentadora Historiadora'.split(' ');
  var M = 'Tomás Hernando Simón Néstor Yesid Jhon_Fredy Uribe Wilson Duarte Vendedor Tío Efraín Ramiro Salcedo Libardo Hombre Benavides Pinzón Empleado Lozano Osorio Inspector Aurelio Señor Técnico Arciniegas Álvaro Gildardo Mateo Mauricio Taxista Patrón Chepe Conductor Germán Muchacho Abogado Chucho Concejal Dueño Comisario Wílmer Doctor_Mejía Portero Escritor'.split(' ');
  var voices = {};
  F.forEach(function (n) { voices[n.replace(/_/g, ' ')] = 'f'; });
  M.forEach(function (n) { voices[n.replace(/_/g, ' ')] = 'm'; });
  voices['Una señora'] = 'f'; voices['Un señor'] = 'm'; voices['Un estudiante'] = 'm'; voices['Un vendedor de tintos'] = 'm';


  /* ---- verbs: the conjugation tables the Verbs screen shows ---- */
  var T_EN = { presente: ['Present', 'presente'], preterito: ['Preterite', 'pretérito'], imperfecto: ['Imperfect', 'imperfecto'], futuro: ['Future', 'futuro'], condicional: ['Conditional', 'condicional'],
    perfecto: ['Present perfect', 'pretérito perfecto'], plusc: ['Past perfect', 'pluscuamperfecto'], futperf: ['Future perfect', 'futuro perfecto'], condperf: ['Conditional perfect', 'condicional perfecto'],
    presubj: ['Present subjunctive', 'presente de subjuntivo'], impsubj: ['Imperfect subjunctive', 'imperfecto de subjuntivo'], perfsubj: ['Present perfect subjunctive', 'pretérito perfecto de subjuntivo'],
    imperativo: ['Command, affirmative', 'imperativo afirmativo'], impneg: ['Command, negative', 'imperativo negativo'] };
  var P_LABEL = ['yo', 'tú', 'él, ella, usted', 'nosotros', 'vosotros (Spain)', 'ellos, ellas, ustedes'], IP_LABEL = ['tú', 'usted', 'nosotros', 'vosotros (Spain)', 'ustedes'];
  function cj(v, t) { try { return E.conjugate(v, t) || []; } catch (e) { return []; } }
  function hlForm(form, base) {
    form = String(form || ''); base = String(base || ''); if (!form || form === base) return null;
    var a = 0; while (a < form.length && a < base.length && form[a] === base[a]) a++;
    var b = 0; while (b < form.length - a && b < base.length - a && form[form.length - 1 - b] === base[base.length - 1 - b]) b++;
    function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
    return esc(form.slice(0, a)) + '<mark class="hl">' + esc(form.slice(a, form.length - b)) + '</mark>' + esc(form.slice(form.length - b));
  }
  function plain(s) { return E.deaccent ? E.deaccent(String(s).toLowerCase()) : fold(s); }
  var CL = null;
  function conjList() { return CL || (CL = (window.VERBS || []).concat(((window.ES_LOOKUP || {}).verbs || []).filter(function (v) { return !E.verbByInf(v.inf); }))); }
  function meanings(en) { return String(en).toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,/]/).map(function (t) { return t.trim().replace(/^to /, ''); }); }
  var conj = {
    list: function () { return conjList().map(function (v) { return { inf: v.inf, en: v.en }; }); },
    /* an infinitive, any form (he dicho, estoy comiendo, se lo he dado too), or the English */
    find: function (q) {
      q = String(q || '').trim().toLowerCase().replace(/[¿?¡!.,]/g, ''); if (!q) return [];
      var out = [], seen = {}, pq = plain(q).replace(/^to /, ''), V = conjList(), by = window.ESLookup.build().verb;
      function add(v, form) { if (v && !seen[v.inf] && out.length < 30) { seen[v.inf] = 1; var o = { inf: v.inf, en: v.en }; if (form) o.form = form; out.push(o); } }
      V.forEach(function (v) { if (plain(v.inf) === pq) add(v); });
      window.ESLookup.phrase(q).forEach(function (c) { add(by[c.verb], c.form || q); });
      if (!/ /.test(q)) try { (E.analyzeToken(q) || []).forEach(function (a) { var v = E.verbByInf(a.inf); if (v) add(v, a.form); }); } catch (e) { /* none */ }
      var re = new RegExp('(^|[^a-z])' + pq.replace(/[^a-z ]/g, '') + '([^a-z]|$)'), eng = /^[a-z ]+$/.test(pq) && pq.length > 1;
      if (eng) V.filter(function (v) { return meanings(v.en).indexOf(pq) >= 0; }).forEach(function (v) { add(v); });
      if (!/ /.test(q) && !out.length && !window.ESLookup.cards(q).length) V.forEach(function (v) { if (plain(v.inf).indexOf(pq) === 0) add(v); });
      if (eng && pq.length > 2) V.forEach(function (v) { if (re.test(String(v.en).toLowerCase())) add(v); });
      return out;
    },
    tables: function (inf) {
      var v = E.verbByInf(inf) || window.ESLookup.build().verb[inf]; if (!v) return [];
      var reg = { inf: v.inf, en: v.en || '', type: v.type }, out = [];
      Object.keys(T_EN).forEach(function (t) {
        var f = cj(v, t), b = cj(reg, t), labels = (t === 'imperativo' || t === 'impneg') ? IP_LABEL : P_LABEL, rows = [];
        labels.forEach(function (p, i) { if (f[i]) rows.push([p, f[i], hlForm(f[i], b[i])]); });
        if (rows.length) out.push({ id: t, name: T_EN[t][0], te: T_EN[t][1], rows: rows });
      });
      try { var g = E.gerund(v), pp = E.participle(v); out.push({ id: 'nonfinite', name: 'Other forms', te: 'formas no personales', rows: [['infinitive', v.inf], ['gerund (-ing)', g], ['past participle', pp]].filter(function (r) { return r[1]; }) }); } catch (e) { /* none */ }
      return out;
    }
  };

  window.ES_LANG = {
    code: 'es', name: 'Spanish', dir: 'ltr', bcp: 'es-CO',
    practice: { url: '../../juegos/', name: 'Juegos', audio: { js: '../../data/word-audio.js', glob: 'ES_WORD_AUDIO', base: '../../juegos/', suffix: '' } },
    accents: ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'],
    conj: conj, fold: fold, strip: strip, expand: expand, smallKind: smallKind, isVerb: isVerb, grade: grade, words: words, lookup: lookup, check: check, voices: voices,
    proofNote: 'spelling, agreement and a set of common mistakes with verbs and prepositions',
    proof: function (text) { return window.EsProof ? window.EsProof.proof(text) : []; }
  };
})();
