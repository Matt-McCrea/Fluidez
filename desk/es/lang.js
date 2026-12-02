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
  function isWordAsTyped(w) {      // is this spelling, accents and all, itself a real form or word? The look-up's lexicon counts too: rebosó, cansón
    var p = window.EsProof, L = window.ESLookup; if (p && p.known && p.known(w)) return true;
    try { var lw = String(w).toLowerCase(), cs = L && L.cards ? L.cards(lw) : []; if (cs.length && !cs.some(function (c) { var x = L.bare(c.x); return x !== lw && L.deacc(x) === L.deacc(lw); })) return true; } catch (e) { /* no look-up on this page */ }   // the look-up folds accents: cancion finds canción, and that is no word
    return !(p && p.known) && readings(w).length > 0;
  }
  /* words that are two words, with and without the accent: say which is which */
  var ACC_PAIR = { tu: 'Tú (with an accent) is you; tu is your.', el: 'Él (with an accent) is he; el is the.', si: 'Sí (with an accent) is yes; si is if.', mi: 'Mí (with an accent) is me after a word like para; mi is my.', se: 'Sé (with an accent) is I know; se is the little word of se llama.', te: 'Té (with an accent) is tea; te is you, as in te llamo.', mas: 'Más (with an accent) is more.',
    donde: 'In a question, dónde takes an accent; in where I live it does not.', como: 'In a question, cómo takes an accent; como (like, as) does not.', que: 'In a question, qué takes an accent; que (that) does not.', cuando: 'In a question, cuándo takes an accent; cuando (when, in a statement) does not.', quien: 'In a question, quién takes an accent.', cual: 'In a question, cuál takes an accent.', cuanto: 'In a question, cuánto takes an accent.', cuantos: 'In a question, cuántos takes an accent.', cuanta: 'In a question, cuánta takes an accent.', cuantas: 'In a question, cuántas takes an accent.' };
  function gradeWord(given, list) {
    var r = CH.checkExact(given, list, {});
    if (r.pass) return { ok: true, near: false, note: '' };
    var g = String(given).trim().toLowerCase();
    if (r.near) {
      /* right but for the accents. hablo and habló are different forms, so that is wrong; cancion for canción is only the accent. */
      var exactSame = list.some(function (a) { return String(a).trim().toLowerCase() === g; });
      if (!exactSame && isWordAsTyped(g)) { var pair = ACC_PAIR[E.deaccent(g)]; return { ok: false, near: false, note: pair || '"' + given.trim() + '" is a different form from the one asked for. The accent changes the word. Look again.' }; }
      var want = list.filter(function (a) { return E.deaccent(String(a).toLowerCase()) === E.deaccent(g); })[0] || list[0];
      return { ok: true, near: true, note: (Desk.dot || String)('Right, but mind the accent: ' + want) };
    }
    var why = wordNote(g, list.map(function (a) { return String(a).trim().toLowerCase(); }));
    if (why) return { ok: false, near: false, note: why };
    /* right verb, wrong form: say what the typed form is */
    var typed = readings(g), want0 = readings(String(list[0]).trim().toLowerCase());
    if (typed.length && want0.length && typed.some(function (t) { return want0.some(function (w) { return w.inf === t.inf; }); })) {
      var t0 = typed[0];
      return { ok: false, near: false, note: 'Right verb, other form: "' + given.trim() + '" is ' + tenseName(t0.tense).toLowerCase() + ', ' + (PERSON_EN[t0.person] || t0.person) + '.' };
    }
    return { ok: false, near: false, note: '' };
  }
  /* one word for another of its own kind: the article, ser or estar, near or far, an ending, a yo form built like a regular verb */
  var ART_G = { el: 'm', la: 'f', los: 'm', las: 'f', un: 'm', una: 'f', unos: 'm', unas: 'f' };
  var DEM = /^(?:este|esta|esto|estos|estas|ese|esa|eso|esos|esas|aquel|aquella|aquello|aquellos|aquellas)$/;
  function wordNote(g, want) {
    var w = want[0]; if (!w || /\s/.test(g) || want.indexOf(g) >= 0) return '';
    if (ART_G[g] && want.every(function (x) { return ART_G[x]; })) return 'Check the article: masculine or feminine, one or more?';
    if (g === 'también' && w === 'tampoco') return 'After a no, "too" becomes tampoco: no fumo, y yo tampoco (me neither).';
    if (g === 'tampoco' && w === 'también') return 'Tampoco answers a no. After a yes, Spanish says también: yo también (me too).';
    var inf = function (x) { return readings(x).map(function (r) { return r.inf; }); };
    var gi = inf(g), wi = want.reduce(function (a, x) { return a.concat(inf(x)); }, []);
    /* the verb first: vive for vives is a person, llueve for llueva a mood, not an ending of gender */
    var vos = (E.analyzeToken(g) || []).some(function (a) { return a.person === 'vosotros'; });
    if (vos && !want.some(function (x) { return (E.analyzeToken(x) || []).some(function (a) { return a.person === 'vosotros'; }); })) return 'That is the vosotros form, used in Spain. This course says ustedes, with the ellos form: ' + w + '.';
    var gr = readings(g), wr = want.reduce(function (a, x) { return a.concat(readings(x)); }, []);
    var sameV = gr.filter(function (t) { return wr.some(function (x) { return x.inf === t.inf; }) && (t.tense !== 'imperativo' || wr.some(function (x) { return x.tense === 'imperativo'; })); });
    if (sameV.length && !sameV.some(function (t) { return wr.some(function (x) { return x.tense === t.tense && x.person === t.person; }); })) {
      if (wr.some(function (x) { return /subj/.test(x.tense); }) && !sameV.some(function (t) { return /subj/.test(t.tense); })) return 'Right verb, but here it takes the subjunctive: ' + w + '.';
      var st0 = sameV.filter(function (t) { return wr.some(function (x) { return x.tense === t.tense; }); })[0];
      if (st0) return 'Right verb, but check who does it: "' + g + '" is for ' + (PERSON_EN[st0.person] || st0.person) + '; here it is ' + (PERSON_EN[wr[0].person] || wr[0].person) + '.';
      return 'Right verb, other tense: "' + g + '" is ' + tenseName(sameV[0].tense).toLowerCase() + '; here it is ' + tenseName(wr[0].tense).toLowerCase() + '.';
    }
    /* a plural after a consonant, a noun that ends in -e */
    if (!gr.length && /[^aeiouáéíóú]s$/.test(fold(g)) && fold(w) === fold(g).replace(/s$/, 'es')) return 'After a consonant the plural adds -es: ' + w + '.';
    if (!gr.length && fold(w) === fold(g) + 'e') return 'This word ends in -e in Spanish: ' + w + '.';
    if (gi.some(function (i) { return /^(?:ser|estar)$/.test(i); }) && wi.some(function (i) { return /^(?:ser|estar)$/.test(i); }) && !gi.some(function (i) { return wi.indexOf(i) >= 0; })) return 'Ser or estar? Think again about which one fits.';
    var far = function (x) { return /^est/.test(x) ? 1 : /^es/.test(x) ? 2 : 3; };
    if (DEM.test(g) && want.every(function (x) { return DEM.test(x); }) && far(g) !== far(w)) return 'Near or far? Este, ese or aquel: look again.';
    if (fold(g) !== fold(w) && !(gr.length && wr.length) && (fold(g).replace(/(?:o|a|os|as|e|es)$/, '') === fold(w).replace(/(?:o|a|os|as|e|es)$/, '') || fold(w) === fold(g) + 'a' || fold(g) === fold(w) + 'a' || fold(w) === fold(g) + 'as' || fold(g) === fold(w) + 'as') && fold(g).length > 2) return 'Check the ending: masculine or feminine, one or more?';   // inglés for inglesa too
    /* salo, haco, quieremos: not a word, but the verb's regular ending on its stem */
    if (!isWordAsTyped(g) && wi.length) {
      var R = readings(w)[0], v = R && R.inf, st = v && v.replace(/(?:ar|er|ir|ír)(?:se)?$/, '');
      if (st && fold(g).indexOf(fold(st).slice(0, Math.max(2, st.length - 2))) === 0) return R.person === 'yo' ? 'Right verb, but its yo form is irregular. Look at the yo form in the verb table.' : 'Right verb, but this form is irregular. Look at the verb table.';
    }
    return '';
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
    var say = function (h) { return hintText(String(h || '').replace(/\*([^*]+)\*/g, '"$1"'), given); };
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
    [wrx('aún(?! así)'), 'todavía'], [wrx('(?<!desde )(?<!hasta )luego de'), 'después de'],
    [wrx('(da|dé|daba|daría|dio) lo mismo'), '$1 igual'],
    [wrx('departamento(s?)'), 'apartamento$1'], [wrx('droguería(s?)'), 'farmacia$1'], [wrx('autobús'), 'bus'], [wrx('autobuses'), 'buses'],
    [wrx('(?:auto|automóvil|coche)'), 'carro'], [wrx('(?:autos|automóviles|coches)'), 'carros'], [wrx('cabello'), 'pelo'], [wrx('cabellos'), 'pelos'], [wrx('sueldo(s?)'), 'salario$1'],
    [wrx('enter([oa]s?)'), 'complet$1'], [wrx('sólo'), 'solo'], [wrx('mil gracias'), 'muchas gracias'], [wrx('chau'), 'chao'], [wrx('porfa'), 'por favor'], [wrx('ud\\.?'), 'usted'], [wrx('uds\\.?'), 'ustedes'],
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
    var s = (/¡\s*(?:pero\s+)?si(?!\p{L})/iu.test(text) ? String(text) : String(text).replace(/¡/g, ' ').replace(/!/g, '.')).replace(/\s+/g, ' ').replace(/ \./g, '.').trim(), P = window.EsProof, D = driveForms();   // ¡si yo no fui!: not a condition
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
    if (en) SAID.forEach(function (p) { if (p[0].test(en)) s = s.replace(p[1], p[2]); });
    if (en && /\b(?:clear|clarif)/i.test(en)) s = s.replace(wrx('(\\p{L}+) (?:bien |muy )?(?:en )?claro(?= que| lo)'), function (m, v) { var to = clearForm(v); return to || m; });
    if (en && /\bpeople\b/i.test(en)) s = s.replace(wrx('(mucha|muchas|tanta|tantas|poca|pocas|cuánta|cuántas|bastante|bastantes) (gente|personas)(?: (\\p{L}+))?'), function (m, q, n, v) {
      var one = q.replace(/s$/, '').replace(/^bastante$/, 'bastante'), sg = one.replace(/o$/, 'a'), vs = v ? numberOf(v, n === 'personas') : '';
      return sg + ' gente' + (v ? ' ' + (vs || v) : '');
    });
    if (en && /\b(?:can|could|will|would) you\b/i.test(en) && /\?/.test(s) && !/(?<!\p{L})(?:puedes|puede|podrías|podría|pueden|podrían)(?!\p{L})/iu.test(s)) s = s.replace(/¿((?:(?:me|nos|lo|la|le|se) )*)(\p{L}+)/u, function (m, cl, v) {
      var r = readings(v.toLowerCase()).filter(function (x) { return x.tense === 'presente' && /^(?:tú|él\/ella)$/.test(x.person) && !/^(?:ser|estar|haber|tener|poder|querer|saber|ir)$/.test(x.inf); })[0];
      if (!r || !/(?:me|nos)/.test(cl + v) && !/repet/.test(v)) return m;
      if (r.inf === 'repetir') cl = cl.replace(/(?:^| )me /, ' ');
      return '¿' + cl.trim().split(' ').filter(Boolean).map(function (c) { return c + ' '; }).join('') + (r.person === 'tú' ? 'puedes ' : 'puede ') + r.inf;
    });
    return s;
  }
  /* the same thing said another way, only where the English asks for it: [English, Spanish, the one form both sides are brought to] */
  var SAID = [
    [/\bmy name(?:'s| is)\b|\bI'm [A-Z]|\bI am [A-Z]/, wrx('mi nombre es'), 'me llamo'], [/\bI'm [A-Z]|\bI am [A-Z]/, /(?<!\p{L})soy (?=\p{Lu}\p{Ll}+(?!\p{L}))/u, 'me llamo '],
    [/\bhis name|\bher name|\byour name|\bwhat's .* name/i, wrx('(?:cuál es )?su nombre(?: es)?'), 'se llama'], [/\byour name|\bwhat's .* name/i, wrx('(?:cuál es )?tu nombre(?: es)?'), 'te llamas'], [/name/i, wrx('¿cómo se llama'), '¿se llama'], [/name/i, wrx('¿cómo te llamas'), '¿te llamas'],
    [/\b(?:idea|clue)\b/i, wrx('ni(?= (?:la )?(?:menor|más mínima|más remota|remota|mínima) idea)'), ''], [/\b(?:idea|clue)\b/i, wrx('(?:la )?(?:más mínima|más remota|remota|mínima) idea'), 'la menor idea'], [/\b(?:faintest|slightest|foggiest) idea|\bno idea\b|\bclue\b/i, wrx('ni idea'), 'la menor idea'],
    [/you're welcome|you are welcome|don't mention it|my pleasure|not at all/i, wrx('(?:por nada|con (?:mucho )?gusto|no hay de qué|a la orden|es un placer|fue un placer|tranquilo|tranquila)'), 'de nada'],
    [/^(?:I'm )?(?:fine|well|good|very well|all good|all right|OK|okay)\b/i, /^(?:(?:estoy|todo|ando|me va|va todo|muy) )(bien)(?=[,.]| gracias|$)/i, '$1'],
    [/\bthe same\b/i, wrx('la misma cosa'), 'lo mismo'], [/\bdelay/i, wrx('la demora'), 'el retraso'], [/\bdelay/i, wrx('una demora'), 'un retraso'], [/\bdelay/i, wrx('las demoras'), 'los retrasos'], [/\bdelay/i, wrx('unas demoras'), 'unos retrasos'], 
    [/\boutside\b|\bout\b/i, wrx('afuera'), 'fuera'], [/^(?:it's|it is) |[.?!] (?:it's|it is) /i, /(?:^|(?<=[.?!¿¡] ?))(?:esto|eso) (es|son) /gi, '$1 '], [/^(?:it's|it is) /i, /^(?:esto|eso) (es|son) /i, '$1 '],
    [/^(?![\s\S]*\byears?\b)[\s\S]*\b(?:\d+|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/i, /(?<!\p{L})((?:tengo|tienes|tiene|tenemos|tienen|tenía|tenías|cumple|cumplí|cumplió|cumplo|cumplimos) (?:\p{L}+ y )?\p{L}+) años(?!\p{L})/u, '$1'],
    [/\bsee you\b/i, wrx('(?:te|lo|la|los|las) veo|nos vemos'), 'hasta'],
    [/\b(?:look(?:ing)? after|take care of|taking care of|care for|caring for)\b/i, wrx('(cuid\\p{L}*) de(?= )'), '$1 a'], [/\b(?:look(?:ing)? after|take care of|taking care of|care for|caring for)\b/i, wrx('(cuid\\p{L}*) del'), '$1 al'],
    [/\brepeat\b/i, wrx('repetirlo'), 'repetir'], [/\brepeat\b/i, wrx('lo (puedes|puede|podrías|podría) repetir'), '$1 repetir'],
    [/^(?![\s\S]*\b(?:sorry|excuse|pardon|hey)\b)/i, /^(?:perdón|perdona|perdone|disculpa|disculpe|oye|oiga),? (?=¿)/i, ''],
    [/\bwarn/i, wrx('te lo (advert\\p{L}+)'), 'te $1'], [/\bwarn/i, wrx('se lo (advert\\p{L}+)'), 'le $1'],
    [/\bin case\b/i, wrx('por si acaso(?= \\p{L})'), 'por si'],
    [/\b(?:may|might|could) be wrong\b/i, wrx('(?:a lo mejor|quizás|quizá|tal vez|puede que|es posible que) me (?:equivoco|equivoque)|(?:a lo mejor|quizás|quizá|tal vez) (?:estoy|esté) equivocad[oa]|(?:puede que|es posible que) esté equivocad[oa]|(?:puedo|podría) (?:estar equivocad[oa]|equivocarme)'), 'puede que me equivoque'],
    [/\b(?:around here|near here|nearby|close by|round here)\b/i, wrx('(?:por (?:aquí|acá) cerca|(?:aquí|acá) cerca|cerca de (?:aquí|acá)|por (?:aquí|acá))'), 'por aquí'],
    [/\b(?:a|an) (?:\w+ )?(?:\w+ )?one\b/i, wrx('(?:otro|uno)(?= más)'), 'uno'], [/\b(?:a|an) (?:\w+ )?(?:\w+ )?one\b/i, wrx('(?:otra|una)(?= más)'), 'una'],
    [/\b(?:hurt|injured)\b/i, wrx('(?:salió|resultó) (?:herido|lastimado)|se (?:lastimó|hirió|lesionó)'), 'salió herido'], [/\b(?:hurt|injured)\b/i, wrx('(?:salieron|resultaron) (?:heridos|lastimados)|se (?:lastimaron|hirieron|lesionaron)'), 'salieron heridos']
  ];
  /* dejar claro, aclarar: form for form */
  function clearForm(v) {
    var r = readings(String(v).toLowerCase()).filter(function (x) { return x.inf === 'dejar'; })[0]; if (!r) return '';
    var S = LIB().search, P = ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], cells = []; try { cells = S.cellsFor('aclarar', r.tense); } catch (e) { return ''; }
    var c = cells[P.indexOf(r.person)]; return c ? String(c.form || c) : '';
  }
  /* trabajan for trabaja after gente: the same verb in the other number */
  function numberOf(v, plural) {
    var r = readings(v.toLowerCase()).filter(function (x) { return x.person === (plural ? 'ellos' : 'él/ella'); })[0]; if (!r) return '';
    var S = LIB().search, cells = []; try { cells = S.cellsFor(r.inf, r.tense); } catch (e) { return ''; } var c = cells[plural ? 2 : 2]; return c ? String(c.form || c) : '';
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
    if (ms.some(function (m) { return /de repente/i.test(m); }) && !ms.some(function (m) { return /de pronto/i.test(m); })) g = g.replace(wrx('de pronto'), 'de repente');   // one way only: in Colombia de pronto is also maybe
    var tries = [g], subs = optionalSubjects(g, cue).slice(0, 3), n = 1 << subs.length;
    for (var k = 1; k < n; k++) tries.push(cut(g, subs.filter(function (t, i) { return k & (1 << i); })));
    for (var i = 0; i < tries.length; i++) { var r; try { r = match(tries[i], ms); } catch (e) { r = null; } if (r && r.pass) return r; }
    return reshaped(tries, ms, en, match);
  }
  /* ---- the same words in another order; the other gender where the English names none ----
   * A form is made from the model and only then compared, so nothing is accepted that is not the model with whole pieces moved:
   * a clause of si, cuando, aunque, para, al... first or last; a time or place phrase at the start, the end, or either side of its
   * verb, inside its own clause; a subject after its verb (llegó el bus) or before it. And: a person the English names with a word of
   * no gender (the lawyer, my cousins) in the feminine, with all that agrees with it; "the cheapest one", "the other one" in the
   * feminine when no noun says what it is. tools/test-es-forms.js checks every form this makes over the whole course. */
  function PX() { var p = window.EsProof; if (p) p.build(); return p ? p._ : { FORMS: {}, NOUN: {}, ADJ: {} }; }
  function tokz(s) { var out = [], re = /[\p{L}\p{M}\d]+|[,;:.?!…]/gu, m; s = String(s); while ((m = re.exec(s))) { if (/^[,;:.?!…]$/.test(m[0])) { if (out.length) out[out.length - 1].p = (out[out.length - 1].p || '') + m[0]; } else out.push({ w: m[0].toLowerCase(), cap: /^\p{Lu}/u.test(m[0]) && m.index > 0 && !/[.?!¿¡]\s*$/.test(s.slice(0, m.index)), p: '' }); } out.ex = /¡/.test(s); return out; }
  function wordsOf(ts) { return ts.map(function (t) { return t.w; }); }
  var NOTV = /^(?:como|para|sobre|entre|bajo|nada|uno|una|todo|contra|sino|cerca|mañana|tarde|bien|mal|nada|cosa|casa|algo|ante|hay)$/, DETV = /^(?:el|un|una|unos|unas|mi|tu|su|mis|tus|sus|este|esta|estos|estas|ese|esa|esos|esas|al|del|de|a|en|con|por|para|sin|nuestro|nuestra|otro|otra|mucho|mucha|cada|muy|más|tan)$/;
  function finAt(ts, i) {
    var w = ts[i] && ts[i].w; if (!w) return false; if (w === 'hay') return true; if (NOTV.test(w)) return false;
    var pv = i ? ts[i - 1].w : ''; if (DETV.test(pv) || (/^(?:la|los|las)$/.test(pv) && PX().NOUN[w])) return false;
    return readings(w).some(function (r) { return !/^(?:gerundio|participio|infinitivo)$/.test(r.tense); });
  }
  var CLW = /^(?:me|te|se|nos|lo|la|le|los|las|les|no)$/;
  function nonFin(w) { return /(?:[aeií]r|ando|iendo|yendo)(?:me|te|se|nos|lo|la|le|los|las|les)*$/.test(w) || PX().FORMS[w] && PX().FORMS[w].some(function (r) { return r[0] === 'participio'; }); }
  function vcx(ts, i) { var a = i, b = i + 1, hab = readings(ts[i].w).some(function (r) { return r.inf === 'haber'; }); while (a > 0 && CLW.test(ts[a - 1].w) && !ts[a - 1].p) a--; for (var k = 0; k < 3 && b < ts.length && !ts[b - 1].p; k++) { var w = ts[b].w; if (/^(?:a|de|que)$/.test(w) && ts[b + 1] && nonFin(ts[b + 1].w) && !ts[b].p) { b += 2; continue; } if (nonFin(w) && (!PX().NOUN[w] || hab && k === 0)) { b++; continue; } break; } return [a, b]; }
  /* time and place phrases that may move, as runs of words */
  var DAYS2 = '(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo|sábados|domingos)', NUM2 = '(?:\\d+|un|una|unos|unas|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|cincuenta|sesenta|cien|mil|varios|varias|muchos|muchas|pocos|pocas)', UNIT2 = '(?:segundos?|minutos?|horas?|días?|semanas?|mes|meses|años?|décadas?|siglos?|rato)';
  var MOVE = new RegExp('^(?:' + [
    'hoy en día', '(?:hoy|ahora|ya|aquí|allá|ahí) mismo', 'al día siguiente', 'el día siguiente', 'al otro día', 'al final', 'al principio', 'por fin', 'de repente', 'a veces', 'de vez en cuando', 'a menudo', 'por suerte', 'otra vez', 'de nuevo', 'una vez (?:al día|a la semana|por semana|al mes|al año)', 'una vez', 'esta (?:mañana|tarde|noche|semana|vez)', 'este (?:mes|año|fin de semana|' + DAYS2 + ')', '(?:el|este) fin de semana(?: pasado| que viene| próximo)?', 'los fines de semana', 'el (?:mes|año|' + DAYS2 + ')(?: pasado| que viene| próximo| siguiente| entrante)?', 'la semana (?:pasada|que viene|próxima|siguiente)', 'el próximo (?:mes|año|fin de semana|' + DAYS2 + ')', 'la próxima semana', 'los ' + DAYS2, 'todos los (?:días|años|meses|' + DAYS2 + '|fines de semana|veranos)', 'todas las (?:semanas|mañanas|tardes|noches)', 'cada (?:día|semana|mes|año|' + DAYS2 + ')', '(?:por|en) la (?:mañana|tarde|noche)', 'de (?:noche|día|madrugada)', 'a la una(?: y media| y cuarto| en punto)?', 'a las ' + NUM2 + '(?: y media| y cuarto| en punto)?(?: de la (?:mañana|tarde|noche))?', 'a (?:mediodía|medianoche)', 'hace ' + NUM2 + ' ' + UNIT2, '(?:en|dentro de) ' + NUM2 + ' ' + UNIT2, 'durante ' + NUM2 + ' ' + UNIT2, NUM2 + ' ' + UNIT2 + ' (?:después|antes|más tarde)', NUM2 + ' veces (?:al día|a la semana|por semana|al mes|al año)', 'en (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|verano|invierno|vacaciones|navidad|diciembre|\\d{4})', 'desde (?:hace ' + NUM2 + ' ' + UNIT2 + '|ayer|\\d{4}|el ' + DAYS2 + ')',
    'a la (?:izquierda|derecha)', '(?:por|cerca de) (?:aquí|acá)', '(?:aquí|acá) cerca',
    '(?:hoy|ayer|anoche|anteayer|ahora|siempre|todavía|aquí|acá|allá|allí|ahí|afuera|adentro|normalmente|generalmente|últimamente)'
  ].join('|') + ')(?= |$)');
  var PLACE2 = /^(?:casa|café|cafetería|oficina|ciudad|parque|tienda|banco|calle|hotel|restaurante|plaza|barrio|centro|mercado|estación|terminal|universidad|colegio|escuela|hospital|aeropuerto|biblioteca|iglesia|cocina|sala|cuarto|habitación|baño|jardín|edificio|país|pueblo|finca|playa|montaña|panadería|farmacia|droguería|supermercado|teatro|cine|museo|gimnasio|trabajo|empresa|reunión|fiesta|clase|bus|carro|tienda|esquina|internet|campo|costa|mar|río|patio|apartamento|almacén)$/;
  var NOT_LOC2 = /^(?:poner|ponerse|meter|dejar|colocar|guardar|echar|tirar|sentarse|instalar|ubicar|esconder|subir|quedar|quedarse|pensar|confiar|creer|consistir|tardar|insistir|convertir|convertirse|entrar|participar|fijarse|interesarse|soñar|especializarse|basarse|apoyarse|caber|caer|meterse)$/;
  var TIMEW = /^(?:hoy|mañana|ayer|anoche|anteayer|lunes|martes|miércoles|jueves|viernes|sábado|domingo|sábados|domingos|día|noche|tarde|semana|fecha)$/;
  var PLACEW = /^(?:a la (?:izquierda|derecha)|(?:por|cerca de) (?:aquí|acá)|(?:aquí|acá) cerca|(?:aquí|allá|ahí) mismo|aquí|acá|allá|allí|ahí|afuera|adentro)$/;
  var NUMW2 = /^(?:\d+|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieci\p{L}+|veint\p{L}*|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|ciento|\p{L}*cient[oa]s|quinient[oa]s|mil|medio|media|cuarto)$/u;
  function blockAt(ts, i) {
    var w = ts[i].w, pv = i ? ts[i - 1].w : '', rest = wordsOf(ts.slice(i, i + 9)).join(' '), m = MOVE.exec(rest), n = m ? m[0].split(' ').length : 0;
    if (n === 1 && /^(?:antes|después|luego)$/.test(w) && ts[i + 1] && /^(?:de|que)$/.test(ts[i + 1].w)) n = 0;
    if (n === 1 && /mente$/.test(w) && ts[i + 1] && (PX().ADJ[ts[i + 1].w] || nonFin(ts[i + 1].w))) n = 0;
    if (n && /^(?:la|una|cada|esta|por|de|el|del|al|en|pasado)$/.test(pv) && /^(?:mañana|tarde|noche)/.test(w)) n = 0;
    if (n && /^(?:de|del|que|más|menos|hasta|desde|y|o|muy|tan|el|la|lo|los|las|un|una|al)$/.test(pv) && n === 1) n = 0;
    if (n > 0 && /^(?:para|de|desde|hasta|por|en|con|a|sin|entre|sobre|durante|todo|toda|todos|todas|cada|este|esta|ese|esa|otro|otra|mismo)$/.test(pv) || n && i && nonFin(pv) && !PX().NOUN[pv] && !finAt(ts, i - 1)) n = 0;   // para esta noche; verlo de nuevo
    if (n && i && readings(pv).some(function (r) { return /^(?:ser|estar)$/.test(r.inf); })) n = 0;   // la reunión es el martes: the phrase is what is said
    if (n && /^cada vez$/.test(wordsOf(ts.slice(i, i + n)).join(' ')) && ts[i + n] && /^(?:más|menos|que|mejor|peor|mayor)$/.test(ts[i + n].w)) n = 0;
    if (n && /veces$/.test(ts[i + n - 1].w) && ts[i + n] && /^(?:el|la|los|las|más|menos|mayor|menor|mejor|peor|lo)$/.test(ts[i + n].w)) n = 0;
    if (n && /^a la (?:izquierda|derecha)$/.test(wordsOf(ts.slice(i, i + n)).join(' ')) && i && !(finAt(ts, i - 1) || ts[i - 1].p)) n = 0;
    if (n && /^(?:antes|después)$/.test(ts[i + n - 1].w) && ts[i + n] && /^(?:de|del|que|al)$/.test(ts[i + n].w)) n = 0;
    if (!n && w === 'en' && ts[i + 1]) {   // en Bogotá, en el café de la esquina
      var k = i + 1; if (ts[k].cap) { while (ts[k + 1] && ts[k + 1].cap && !ts[k].p) k++; n = k + 1 - i; }
      else { if (/^(?:el|la|mi|tu|su|este|esta|ese|esa|nuestro|nuestra|un|una)$/.test(ts[k].w) && !ts[k].p) k++; if (ts[k] && PLACE2.test(ts[k].w) && (k > i + 1 || ts[k].w === 'casa')) { n = k + 1 - i; if (ts[k + 1] && ts[k + 1].w === 'de' && !ts[k].p && ts[k + 2]) { var q = k + 2; if (/^(?:la|el|mi|tu|su)$/.test(ts[q].w)) q++; if (ts[q] && (ts[q].cap || PLACE2.test(ts[q].w))) n = q + 1 - i; } } }
      if (n && ts[i + n] && !ts[i + n - 1].p && (PX().ADJ[ts[i + n].w] || adjFem(ts[i + n].w) || /^(?:de|del)$/.test(ts[i + n].w))) n = 0;   // en la casa verde
      if (n && i && !(finAt(ts, i - 1) || nonFin(ts[i - 1].w) || ts[i - 1].p || /mente$|^(?:no|ya|también|siempre|ahora|hoy|ayer)$/.test(ts[i - 1].w))) n = 0;   // una panadería en Manizales: the place is the noun's
      if (n && ts[i + n] && !ts[i + n - 1].p && (PX().NOUN[ts[i + n].w] || NOUNS()[ts[i + n].w] || NUMW2.test(ts[i + n].w))) n = 0;   // en la casa número ochenta: the place goes on
      if (n) n = -n;   // a place: not with a verb of putting or being somewhere
    }
    /* never off a word that measures it (mucho antes, un poco después), never off what follows it (al final de, hoy que) */
    if (n && /^(?:mucho|poco|bastante|algo|demasiado|muy|tan|tanto|más|menos|casi|hasta|incluso|solo|sólo|justo|aun|aún|apenas|ni|tiempo|rato)$/.test(pv)) n = 0;
    if (n === 1 && (new RegExp('^' + UNIT2 + '$').test(pv) || NUMW2.test(pv))) n = 0;   // un minuto antes, dos días después
    if (n > 0 && !ts[i + n - 1].p) { var m2 = MOVE.exec(wordsOf(ts.slice(i + n, i + n + 8)).join(' ')); if (m2 && /^(?:(?:por|en) la (?:mañana|tarde|noche)|a las? )/.test(m2[0])) n += m2[0].split(' ').length; }   // el domingo en la mañana, el viernes a las siete: one phrase
    var txt = wordsOf(ts.slice(i, i + Math.abs(n))).join(' '), nxw = n && ts[i + Math.abs(n)] && !ts[i + Math.abs(n) - 1].p ? ts[i + Math.abs(n)].w : '';
    if (n && /^(?:(?:por|en) la (?:mañana|tarde|noche)|a las? |de la )/.test(txt) && (TIMEW.test(pv) || NUMW2.test(pv) || /^(?:como|de|hasta|desde|entre|no|un|una)$/.test(pv))) n = 0;   // hoy en la tarde, el martes por la tarde, de ocho a cinco, como a las nueve
    if (n && i && /^(?:no|como)$/.test(pv)) n = 0;   // el martes, no el lunes
    if (n && /^(?:día|por|sí|ya|mismo|entrante|pasado|pasada)$/.test(nxw)) n = 0;   // hoy día, hoy por hoy, ahora sí
    if (n && nxw && (PX().ADJ[nxw] || adjFem(nxw)) && !finAt(ts, i + Math.abs(n))) n = 0;   // el año entrante
    if (n && /^de (?:noche|día|madrugada)$/.test(txt) && readings(pv).some(function (r) { return r.inf === 'hacer' || r.inf === 'hacerse'; })) n = 0;   // se hizo de noche
    if (n && /^aquí|^acá/.test(txt) && nxw && readings(nxw).some(function (r) { return r.inf === 'tener'; }) || n && /^(?:la|lo|las|los)$/.test(nxw) && /^(?:aquí|acá)$/.test(txt)) n = 0;   // aquí tienes: it hands something over
    if (n && ts[i + Math.abs(n)] && !ts[i + Math.abs(n) - 1].p && /^(?:de|del|que|como|cuando|donde)$/.test(ts[i + Math.abs(n)].w)) n = 0;
    if (n > 0 && PLACEW.test(wordsOf(ts.slice(i, i + n)).join(' '))) n = -n;   // aquí, a la derecha: a place too
    for (var j = i; j < i + Math.abs(n) - 1; j++) if (ts[j].p) return 0;   // no comma inside
    return n;
  }
  /* the pieces of one sentence that stand apart: a new clause begins at a comma or at a word that opens one */
  var OPENS = /^(?:que|si|cuando|aunque|porque|mientras|donde|quien|quienes|cual|cuales|pero|sino|y|e|o|u|ni|como|apenas|hasta|para|sin|antes|después|al|pues|entonces)$/;
  function segs(ts) {
    var bl = [], i, out = [], cur = [];
    for (i = 0; i < ts.length;) { var n = blockAt(ts, i); if (n) { var lb = bl[bl.length - 1]; if (lb && lb[1] === i && !ts[i - 1].p && !lb[2] && n > 0 && /^(?:por|en|a|de)$/.test(ts[i].w)) lb[1] = i + n; else bl.push([i, i + Math.abs(n), n < 0]); i += Math.abs(n); } else i++; }   // el domingo por la mañana is one
    var inBlock = function (k) { return bl.some(function (b) { return k > b[0] && k < b[1]; }); };
    var opens = function (k) { var w = ts[k].w, nx = ts[k + 1]; if (w === 'que' && (nx && nonFin(nx.w) && !PX().NOUN[nx.w] && !finAt(ts, k + 1) && k && (/^(?:nada|algo|mucho|poco|más|menos|tanto|hay|qué)$/.test(ts[k - 1].w) || readings(ts[k - 1].w).some(function (r) { return /^(?:tener|haber)$/.test(r.inf); })) || ts.slice(Math.max(0, k - 3), k).some(function (t) { return /^(?:más|menos|mejor|peor|mayor|menor)$/.test(t.w); }))) return false; if (/^(?:para|sin|hasta|antes|después|al|como)$/.test(w)) return !!nx && (/^(?:que|de)$/.test(nx.w) || nonFin(nx.w) && !PX().NOUN[nx.w]); return OPENS.test(w); };
    for (i = 0; i < ts.length; i++) { if (cur.length && !inBlock(i) && (opens(i) || ts[i - 1].p)) { out.push(cur); cur = []; } cur.push(i); }
    if (cur.length) out.push(cur);
    /* a phrase set off at the start with a comma belongs to what follows it */
    for (i = 0; i < out.length - 1; i++) { var s0 = out[i], b0 = bl.filter(function (b) { return b[0] === s0[0] && b[1] === s0[s0.length - 1] + 1; })[0]; if (b0 && !OPENS.test(ts[out[i + 1][0]].w)) { out[i + 1] = s0.concat(out[i + 1]); out.splice(i, 1); i--; } }
    /* y, o, pero join two clauses only when both have a verb of their own: treinta y nueve, blanco y negro, alemana y muy simpática are one piece */
    for (i = 1; i < out.length; i++) { var c0 = ts[out[i][0]], nx0 = ts[out[i][0] + 1]; if (/^(?:y|e|o|u|ni|pero|sino)$/.test(c0.w) && (!clauseFin(ts, out[i]) || !clauseFin(ts, out[i - 1]) || nx0 && NUMW2.test(nx0.w))) { out[i - 1] = out[i - 1].concat(out[i]); out.splice(i, 1); i--; } }
    return { segs: out, blocks: bl };
  }
  function clauseFin(ts, sg) { return sg.some(function (k) { var w = ts[k].w; return finAt(ts, k) && (readings(w).some(function (r) { return !/^(?:gerundio|participio|infinitivo)$/.test(r.tense) && !(r.tense === 'presente' && r.person === 'yo'); }) || !(PX().NOUN[w] || PX().ADJ[w] || NOUNS()[w])); }); }
  /* a clause that says which one (el libro que compré, la casa donde vivo): nothing moves in it, and nothing before it moves away from it */
  var COMPL = /^(?:de|a|en|con|por|para|hasta|ya|así|sin|aunque|más|menos|mejor|peor|mayor|menor|tanto|tan|bien|claro|ojalá|pues|y|o|pero|sino|cierto|obvio|seguro|posible|probable|importante|necesario|verdad|lástima|pena|pesar|lógico|raro|normal|increíble|mal|qué|ahora|siempre|no|sí)$/;
  function relSeg(ts, sg) {
    var k = sg[0], w = ts[k].w; if (!k || !/^(?:que|quien|quienes|donde|cual|cuales|cuyo|cuya|cuyos|cuyas|cuando)$/.test(w)) return false;
    var pv = ts[k - 1]; if (/[,;:]/.test(pv.p)) return w !== 'cuando';
    if (w === 'cuando') return /^(?:día|días|momento|vez|época|tiempo|año|años|hora|noche|tarde|mañana|semana|mes)$/.test(pv.w);
    if (finAt(ts, k - 1) || nonFin(pv.w) && !PX().NOUN[pv.w]) return false;
    if (/^(?:de|a|en|con|por|para)$/.test(pv.w)) { var p2 = ts[k - 2]; return !!p2 && !(finAt(ts, k - 2) || nonFin(p2.w) || /^(?:antes|después|pesar|hecho|seguro|segura|seguros|seguras|contento|contenta|contentos|contentas|cansado|cansada|orgulloso|orgullosa)$/.test(p2.w) || PX().ADJ[p2.w] && !PX().NOUN[p2.w]); }
    return !COMPL.test(pv.w);
  }
  /* a clause that ends where a new one begins, or at the end */
  function closesSeg(ts, S, sg) {
    var L = sg[sg.length - 1]; if (L === ts.length - 1 || /[;:.?!…]/.test(ts[L].p)) return true;
    var nx = S.segs[S.segs.indexOf(sg) + 1]; if (!nx || relSeg(ts, nx) || /^(?:que|si|como|donde|quien|quienes|cual|cuales)$/.test(ts[nx[0]].w)) return false;   // le horrorizaba que...: the clause goes on
    return clauseFin(ts, nx) || /^(?:para|sin|al|antes|después|hasta)$/.test(ts[nx[0]].w) && nx.some(function (k) { return nonFin(ts[k].w) && !PX().NOUN[ts[k].w]; });
  }
  var CMPW = /^(?:más|menos|mejor|peor|mayor|menor|tan|tanto|tanta|tantos|tantas|igual|mismo|misma)$/;
  function compSeg(ts, S, sg) { var i0 = -1; sg.forEach(function (k) { if (i0 < 0 && CMPW.test(ts[k].w)) i0 = k; }); if (i0 < 0) return false; var nx = S.segs[S.segs.indexOf(sg) + 1]; return sg.some(function (k) { return k > i0 && /^(?:que|de|del|como)$/.test(ts[k].w); }) || !!nx && /^(?:como|que)$/.test(ts[nx[0]].w); }
  function render2(ts) { return ts.map(function (t) { return t.w + (!t.p ? '' : t === ts[ts.length - 1] ? (/[.?!]/.test(t.p) ? t.p.replace(/[,;:]/g, '') : '') : t.p.replace(/[.?!…]/g, '')); }).join(' ') + (ts.length && !/[.?!]/.test(ts[ts.length - 1].p || '') && ts.some(function (t) { return /[?]/.test(t.p || ''); }) ? '?' : ''); }
  var WH = /^(?:qué|cómo|dónde|cuándo|quién|quiénes|cuánto|cuánta|cuántos|cuántas|cuál|cuáles|adónde|por)$/;
  /* every order with one phrase moved inside its own clause */
  function phraseMoves(ts) {
    var S = segs(ts), out = [];
    S.blocks.forEach(function (b) {
      var seg = S.segs.filter(function (s) { return s.indexOf(b[0]) >= 0; })[0]; if (!seg || seg.indexOf(b[1] - 1) < 0) return;
      var piece = ts.slice(b[0], b[1]).map(function (t) { return { w: t.w, p: '' }; }), endP = ts[b[1] - 1].p, rest = seg.filter(function (k) { return k < b[0] || k >= b[1]; });
      if (!rest.length) return;
      var vi = -1; for (var r = 0; r < rest.length; r++) if (finAt(ts, rest[r])) { vi = r; break; }
      if (vi < 0) return;
      if (rest.filter(function (k) { return finAt(ts, k) && !readings(ts[k].w).some(function (x) { return x.inf === 'haber'; }) || false; }).length > 1 && rest.filter(function (k) { return finAt(ts, k); }).length > 1 && !(rest.length === 2)) { var fs2 = rest.filter(function (k) { return finAt(ts, k); }); var cx2 = vcx(ts, fs2[0]); if (fs2.some(function (k) { return k >= cx2[1]; })) return; }   // two verbs, two clauses: the phrase may be either's
      if (b[2]) { var cxp = vcx(ts, rest[vi]), inf = []; for (var q = cxp[0]; q < cxp[1]; q++) inf = inf.concat(readings(ts[q].w).map(function (x) { return x.inf.replace(/se$/, ''); }), (PX().FORMS[ts[q].w] || []).map(function (r) { return String(r[2]).replace(/se$/, ''); }), /(?:[aeií]r)(?:se|me|te|nos|lo|la|le|los|las|les)*$/.test(ts[q].w) ? [ts[q].w.replace(/(?:se|me|te|nos|lo|la|le|los|las|les)+$/, '').replace(/í/, 'i')] : []); if (inf.some(function (x) { return NOT_LOC2.test(x) || /^(?:estar|ser)$/.test(x) && ts[rest[vi]].w !== 'hay'; })) return; }   // ¿has estado en Cartagena?
      var cx = vcx(ts, rest[vi]), va = rest.indexOf(cx[0]) < 0 ? vi : rest.indexOf(cx[0]), vb = rest.indexOf(cx[1] - 1) + 1; if (vb <= 0) vb = vi + 1;
      var later = rest.slice(vb).some(function (k) { return nonFin(ts[k].w) && !PX().NOUN[ts[k].w] && !finAt(ts, k); }); if (later && b[0] > rest[vb - 1]) return;   // dejar la playa para mañana: the phrase may be the infinitive's
      /* only from one edge of its own clause to the other: never into the middle, never in a clause that says which one, never in a comparison */
      if (relSeg(ts, seg) || compSeg(ts, S, seg) || !closesSeg(ts, S, seg)) return;
      if (/^(?:hasta|como|para|sin|antes|después|al)$/.test(ts[seg[0]].w) && seg[0] !== b[0]) return;
      var off = OPENS.test(ts[seg[0]].w) && seg[0] !== b[0] ? 1 : 0, pos = rest.filter(function (k) { return k < b[0]; }).length, CO = /^(?:y|e|o|u|ni|pero|sino)$/;
      if (b[0] - 1 > seg[0] && CO.test(ts[b[0] - 1].w) || seg.indexOf(b[1]) >= 0 && CO.test(ts[b[1]].w)) return;   // hoy y mañana: a pair stays a pair
      if (seg.slice(0, -1).some(function (k) { return k >= b[1] && /[,;:]/.test(ts[k].p); }) || S.blocks.some(function (o) { return o !== b && (o[1] === b[0] || o[0] === b[1]); })) return;   // no martes, sino el miércoles; aquí adentro
      var edgeTaken = function (at) { var k = at === rest.length ? rest[rest.length - 1] : rest[at]; return S.blocks.some(function (o) { return o !== b && (at === rest.length ? o[1] - 1 === k : o[0] === k); }); };
      var imper = readings(ts[rest[vi]].w).some(function (r) { return /^(?:imperativo|impneg)$/.test(r.tense); });
      var spots = pos === off && rest.length > off ? [rest.length] : pos === rest.length ? [off] : [];
      if (rest.length - off < 2) return;   // aquí tienes: too short to move
      var si = S.segs.indexOf(seg), nxs = S.segs[si + 1], pvs = S.segs[si - 1];
      if (piece.length === 1 && /^(?:luego|después|antes|entonces)$/.test(piece[0].w) && pos === off && (off || b[0] && ts[b[0] - 1].p)) return;   // primero comimos, luego...: it says what came next
      if (spots[0] === rest.length && nxs && /^(?:y|e|o|u|ni|pero|sino)$/.test(ts[nxs[0]].w)) return;   // siempre hacía la tarea y ayudaba: the phrase may be for both
      if (seg.some(function (k) { return k !== seg[0] && CO.test(ts[k].w) && (spots[0] === rest.length ? k > b[0] : k < b[0]); })) return;   // never across y or pero
      if (spots[0] === off && b[2] && rest.indexOf(cx[1] - 1) !== rest.length - 1 && !(cx[1] - 1 >= b[0])) return;   // busco trabajo en un colegio: the place may be the noun's
      if (spots[0] === off && off && va !== off) return;
      var W = function (k) { return ts[k] ? ts[k].w : ''; }, rl = rest[rest.length - 1], r0 = rest[off];
      if (/^(?:de|del|a|al|en|con|por|para|sin|sobre|el|la|los|las|un|una|que|y|o|nadie|nada|todo|todos|yo|tú|él|ella|usted|ellos|ellas|ustedes)$/.test(W(rl)) && spots[0] === rest.length) return;   // voy a hablar de…; no encontró las llaves nadie
      if (readings(W(rl)).some(function (r) { return r.inf === 'haber'; })) return;   // todavía no he: nothing after the helper
      if (spots[0] === off && (TIMEW.test(W(r0)) || /^(?:luego|después|antes|entonces|ya|todavía|ahora|siempre|nunca|también|tampoco|primero)$/.test(W(r0)))) return;
      if (spots[0] === rest.length && TIMEW.test(W(rl))) return;   // no quedan boletas para el sábado ahora   // mañana hay reunión a las nueve
      if (spots[0] === off && /^(?:ojalá|quizás|quizá|tal|a)$/.test(W(r0))) return;   // ojalá hubiera hablado contigo antes
      if (spots[0] === off && va > off && rest.slice(va, vi).some(function (k) { return /^(?:lo|la|los|las)$/.test(W(k)); })) return;   // las flores nos las compró el lunes: the thing named first stays first
      if (spots[0] === off && rest.some(function (k, q) { return W(k) === 'lo' && W(rest[q + 1]) === 'de'; })) return;   // ¿supiste lo de Yesid ayer?
      if (spots[0] === off && b[0] > 1 && (PX().NOUN[W(b[0] - 1)] || NOUNS()[W(b[0] - 1)]) && /^(?:de|del|al|a|en|para|con|sin|sobre)$/.test(W(b[0] - 2))) return;   // antes del viaje en junio
      if (/^(?:otra vez|de nuevo|una vez|a veces|de repente)$/.test(wordsOf(piece).join(' ')) && rest.some(function (k) { return /^(?:no|nunca|jamás)$/.test(W(k)); })) return;   // que no llegara tarde otra vez
      if (piece[0].w === 'hace' && readings(ts[rest[vi]].w).some(function (r) { return r.tense === 'presente'; })) return;   // tengo fiebre hace tres días: so long, and still
      if (piece.length === 1 && piece[0].w === 'siempre' && spots[0] === rest.length && !(seg[seg.length - 1] === ts.length - 1 || /[.;:?!]/.test(ts[seg[seg.length - 1]].p))) return;   // siempre me alegro cuando...
      if (spots[0] === off && b[0] && readings(ts[b[0] - 1].w).some(function (x) { return /^(?:decir|poner|anunciar|indicar|marcar|señalar|preguntar|responder|contestar|escribir)$/.test(x.inf); })) return;   // la invitación dice a las siete: that is what it says   // que una hora antes yo saliera: in a clause that is part of another, the verb comes next
      if (pos === off && /,/.test(endP) && b[1] - 1 !== seg[seg.length - 1]) return;   // al final, no vale la pena: a word to the listener stays first
      if (spots[0] === off && !(seg[0] === 0 || off || /[.;:?!]/.test(ts[seg[0] - 1].p) || pvs && subStart(ts, pvs[0]))) return;   // Ana, que vive en Chile, viene en julio: the clause began before
      spots = spots.filter(function (at) { return !edgeTaken(at); });   // mañana hay reunión a las nueve: one phrase on each side stays so
      if (spots[0] === off && (imper || b[2] && (off || va !== off) || rest.slice(off, va + 1).some(function (k) { return WH.test(ts[k].w); }))) spots = [];   // pronto escríbeme; en Lima ella vive; ¿los sábados qué haces?
      spots.forEach(function (at) {
        var segNew = rest.slice(0, at).map(function (k) { return { w: ts[k].w, p: ts[k].p }; }).concat(piece, rest.slice(at).map(function (k) { return { w: ts[k].w, p: ts[k].p }; }));
        if (b[1] - 1 === seg[seg.length - 1] && endP) segNew[segNew.length - 1 === at + piece.length - 1 ? segNew.length - 1 : segNew.length - 1].p = endP;
        if (at === rest.length && segNew[at - 1] && segNew[at - 1].p) { segNew[at + piece.length - 1].p = segNew[at - 1].p; segNew[at - 1].p = ''; }
        var before = ts.slice(0, seg[0]), after = ts.slice(seg[seg.length - 1] + 1);
        out.push(render2(before.concat(segNew, after)));
      });
    });
    return out;
  }
  /* a subordinate clause first or last */
  var SUB1 = /^(?:si|cuando|aunque|mientras|apenas|en cuanto|hasta que|desde que|antes de|antes de que|después de|después de que|al|para|para que|sin|sin que|a pesar de|siempre que|cada vez que|una vez que|ya que|en caso de|en caso de que|de ser así)(?= |$)/;
  var NOT_BEFORE2 = /^(?:en|a|con|sobre|y|o|e|u|ni|pero|sino|que|como|porque|aun|solo|apenas|casi|por|de|desde|hasta|para|hace|mucho|cada|todo|tal|incluso|justo|es|fue|era|son|será|sería|sea|fuera|no)$/;
  var WHETHER2 = /^(?:saber|preguntar|decir|dudar|ver|averiguar|depender|importar|avisar|confirmar|mirar|imaginar|recordar|olvidar|entender|parecer|revisar|explicar|esperar|querer|decidir|resolver|definir|determinar|consultar|comprobar|verificar|investigar|analizar|evaluar|estudiar|considerar|discutir|aclarar|establecer|probar|calcular|pensar|contar|fijar|fijarse|notar|ignorar)$/;
  function subStart(ts, i) {
    var r = wordsOf(ts.slice(i, i + 6)).join(' '), m = SUB1.exec(r); if (!m) return false; var n = m[0].split(' ').length, nx = ts[i + n];
    if (/^(?:al|para|sin|antes de|después de|a pesar de|en caso de)$/.test(m[0]) && !(nx && (isInf(nx.w) || CLW.test(nx.w) && ts[i + n + 1] && isInf(ts[i + n + 1].w)))) return false;   // al súper is no clause
    if (m[0] === 'si' && nx && /^(?:bien|no|es|acaso)$/.test(nx.w)) return false;
    if (m[0] === 'al' && nx && nx.w === 'parecer' || m[0] === 'para' && nx && /^(?:ser|decir|decirlo|serte|serle|terminar|acabar|concluir|empezar|comenzar|resumir|cerrar|finalizar|abreviar)$/.test(nx.w) || m[0] === 'en cuanto' && nx && nx.w === 'a') return false;   // al parecer, para ser sincero: a word to the listener, not a clause
    return true;
  }
  var INFS = null;
  function isInf(w) {   // a real infinitive, with its little words on: llegar, tocarla, decírnoslo
    if (!INFS) { INFS = Object.create(null); var F = PX().FORMS; Object.keys(F).forEach(function (k) { F[k].forEach(function (r) { INFS[String(r[2]).replace(/se$/, '')] = 1; }); }); }
    var b = String(w).replace(/(?:me|te|se|nos|lo|la|le|los|las|les)+$/, '').normalize('NFD').replace(/[\u0301]/g, '').normalize('NFC');
    return /(?:ar|er|ir)$/.test(b) && (!!INFS[b] || readings(w).some(function (r) { return r.tense === 'infinitivo'; }));
  }
  function hasV(ts) { return ts.some(function (t, k) { return finAt(ts, k) || nonFin(t.w) && !PX().NOUN[t.w]; }); }
  function commaIn2(ts) { return ts.slice(0, -1).some(function (t) { return /[,;:]/.test(t.p); }); }
  function clauseMoves(ts) {
    var out = [];
    if (subStart(ts, 0)) {
      var k = -1; for (var i = 1; i < ts.length - 1; i++) if (/,/.test(ts[i].p) && hasV(ts.slice(0, i + 1))) { k = i; break; }
      if (k > 0) { var sub = ts.slice(0, k + 1), main = ts.slice(k + 1); if (hasV(main) && !commaIn2(main) && !/^(?:y|e|o|u|pero|sino|que|porque|entonces|pues|así|ni)$/.test(main[0].w) && !main.some(function (t) { return /^(?:que|si|cuando|aunque|porque|mientras|donde|como|quien|quienes|cual|cuales|lo)$/.test(t.w); }) && !ts.ex) out.push(render2(main.concat(sub))); }   // no lo es: lo is the clause; ¡si yo no fui!   // at the end it would join the last clause of several
    }
    for (var p = 2; p < ts.length - 1; p++) {
      if (!subStart(ts, p) || ts[p - 1].p || /^(?:sin|antes|después)$/.test(ts[p].w)) continue;
      var mn = ts.slice(0, p), sb = ts.slice(p);
      if (commaIn2(mn) || commaIn2(sb) || NOT_BEFORE2.test(mn[mn.length - 1].w) || !hasV(sb)) continue;
      if (mn.some(function (t) { return CMPW.test(t.w) || t.w === 'tal'; }) || sb.some(function (t) { return /^(?:y|e|o|u|pero|sino)$/.test(t.w); }) || readings(mn[mn.length - 1].w).some(function (r) { return r.inf === 'estar'; }) || mn[mn.length - 1].w === 'estar') continue;   // me enredé tanto al explicar... que; deben de estar al llegar
      if (ts[p].w === 'si' && (PX().ADJ[mn[mn.length - 1].w] || /^(?:bien|claro|seguro|cierto)$/.test(mn[mn.length - 1].w) || mn.some(function (t) { return (PX().FORMS[t.w] || []).some(function (r) { return WHETHER2.test(String(r[2]).replace(/se$/, '')); }); }))) continue;   // no está claro si; no he entendido bien si
      if (/^(?:hasta|desde|para|de)$/.test(ts[p].w) || ts[p].w === 'sin' && ts[p + 1] && ts[p + 1].w === 'que' || mn.some(function (t) { return /^(?:que|quien|quienes|donde|cual|cuales)$/.test(t.w); })) continue;   // hasta que, para + infinitive stay last; nothing out of a clause that says which one
      var vs = mn.filter(function (t, k) { return finAt(mn, k); }); if (vs.length !== 1 && !(vs.length === 0 && hasV(mn))) continue;
      if (ts[p].w === 'si' && mn.some(function (t) { return readings(t.w).some(function (r) { return WHETHER2.test(r.inf.replace(/se$/, '')); }) || WHETHER2.test(t.w.replace(/(?:se|me|te|lo|la|le|nos)+$/, '')); })) continue;
      if (/^(?:fue|es|era|será|sería|son|eran|fueron|serán|serían)$/.test(mn[0].w) || ts[p].w === 'cuando') continue;   // era una tarde cuando...; ya nos íbamos cuando...: the cuando clause is what happened next   // era una tarde fría cuando sonó el teléfono
      if (ts[p].w === 'si' && nonFin(mn[mn.length - 1].w) && !PX().NOUN[mn[mn.length - 1].w]) continue;   // queda por resolver si: whether
      out.push(render2(sb.concat(mn))); break;
    }
    return out;
  }
  /* the subject after its verb, or before it */
  var UNACC = /^(?:llegar|venir|salir|entrar|pasar|ocurrir|suceder|morir|nacer|caer|caerse|volver|regresar|quedar|quedarse|faltar|sobrar|gustar|encantar|molestar|doler|interesar|importar|preocupar|parecer|existir|aparecer|desaparecer|sonar|funcionar|costar|durar|ser|estar|convenir|irse|ir|empezar|comenzar|terminar|acabar|seguir|cambiar)$/;
  var SUBJ_HEAD = /^(?:el|la|los|las|mi|mis|tu|tus|su|sus|este|esta|estos|estas|ese|esa|esos|esas|nuestro|nuestra|nuestros|nuestras)$/;
  function subjectMoves(ts) {
    var S = segs(ts), out = [];
    S.segs.forEach(function (seg) {
      var s = seg.map(function (k) { return ts[k]; }), off = 0; if (OPENS.test(s[0].w)) off = 1;
      if (/^(?:hasta|como|para|sin|antes|después|al)$/.test(s[0].w)) return;   // hasta los globos se caen: hasta is even
      var inBl = function (l) { return l.some(function (t) { var k = ts.indexOf(t); return S.blocks.some(function (b) { return k >= b[0] && k < b[1]; }); }); };
      var vi = -1; for (var r = off; r < s.length; r++) if (finAt(s, r)) { vi = r; break; } if (vi < 0) return;
      var cx = vcx(s, vi), inf = readings(s[vi].w).filter(function (x) { return /él\/ella|ellos/.test(x.person); }).map(function (x) { return x.inf.replace(/se$/, ''); }); if (!inf.length) return;
      var np = s.slice(off, cx[0]), tail = s.slice(cx[1]), isNP = function (l) { var z = l.length && l[l.length - 1].w; return l.length && l.length <= 4 && (l.length === 1 || NOUNS()[z] || PX().NOUN[z] || l[l.length - 1].cap || PX().ADJ[z]) && (SUBJ_HEAD.test(l[0].w) && l.length >= 2 || l.length === 1 && (l[0].cap || /^(?:eso|esto|ella|él|ellos|ellas|usted|ustedes)$/.test(l[0].w))) && !l.slice(0, -1).some(function (t) { return t.p; }); };
      var put = function (a) { var e = ts[seg[seg.length - 1]].p, c = a.map(function (t) { return { w: t.w, p: t.p, cap: t.cap }; }); c.forEach(function (t, q) { if (q < c.length - 1 && t.p === e) t.p = ''; }); c[c.length - 1].p = e; out.push(render2(ts.slice(0, seg[0]).concat(c, ts.slice(seg[seg.length - 1] + 1)))); };   // the comma that closed the clause still closes it
      var head = s.slice(0, off);
      var lastSeg = seg[seg.length - 1], closes = lastSeg === ts.length - 1 || /[;:.?!]/.test(ts[lastSeg].p) || ts[lastSeg + 1] && /^(?:y|e|o|u|pero|sino|cuando|si|aunque|porque|mientras|pues)$/.test(ts[lastSeg + 1].w), after = ts[lastSeg + 1];
      /* only a plain subject (el bus, mi hermana, Ana) and one verb that says something happens to it, with nothing else in the clause: llegó el bus / el bus llegó */
      var dat = s.slice(cx[0], vi).some(function (t) { return /^(?:me|te|le|nos|les)$/.test(t.w); }), sez = s.slice(cx[0], vi).some(function (t) { return t.w === 'se'; });
      var plainV = inf.some(function (x) { return /^(?:llegar|venir|salir|entrar|ocurrir|suceder|morir|nacer|caer|existir|aparecer|desaparecer|funcionar|regresar)$/.test(x) || /^(?:gustar|encantar|doler|interesar|importar|preocupar|molestar|faltar|sobrar|convenir|fascinar|quedar)$/.test(x) && dat || /^(?:ir|acabar|morir|caer|romper|dañar|perder|olvidar|quemar|ir)$/.test(x) && sez; }) && (cx[1] === vi + 1 || cx[1] === vi + 2 && readings(s[vi].w).some(function (x) { return x.inf === 'haber'; }));   // one verb, or haber and its participle: viene retrasado is not
      var pl = function (l) { return /^(?:los|las|mis|tus|sus|estos|estas|esos|esas|nuestros|nuestras)$/.test(l[0].w); }, agrees = function (l) { return readings(s[vi].w).some(function (x) { return x.person === (pl(l) ? 'ellos' : 'él/ella'); }); };
      var subj = function (l) { return isNP(l) && (l.length >= 2 || l[0].cap) && !/^(?:eso|esto|aquello)$/.test(l[0].w) && agrees(l) && !inBl(l) && !l.slice(1).some(function (t) { return /^(?:a|al|de|del|en|con|por|para|sin|que)$/.test(t.w); }); }, okSeg = closesSeg(ts, S, seg) && !relSeg(ts, seg) && !(off && WH.test(s[0].w)) && !s.slice(off, cx[0]).some(function (t) { return WH.test(t.w); });
      if (plainV && okSeg && subj(np) && !tail.length) put(head.concat(s.slice(cx[0], cx[1]), np));
      if (plainV && okSeg && !np.length && subj(tail)) put(head.concat(tail, s.slice(cx[0], cx[1])));
      if (np.length === 1 && /^(?:eso|esto)$/.test(np[0].w) && tail.length === 1 && /^(?:lo|el|la|los|las)$/.test(tail[0].w) && after && after.w === 'que' && readings(s[vi].w).some(function (x) { return x.inf === 'ser'; })) put(head.concat(s.slice(cx[0], cx[1]), np, tail));
      if (!np.length && tail.length === 1 && /^(?:eso|esto)$/.test(tail[0].w) && after && after.w === 'que' && readings(s[vi].w).some(function (x) { return x.inf === 'ser'; })) put(head.concat(tail, s.slice(cx[0], cx[1])));
    });
    return out;
  }
  /* the person the English names with no gender, in the other gender; "the cheapest one" in the other gender */
  var EN_G = /\b(?:he|him|his|himself|she|her|hers|herself|man|men|woman|women|boy|boys|girl|girls|guy|lady|ladies|sir|madam|mr|mrs|ms|miss|male|female|brothers?|sisters?|sons?|daughters?|father|mother|dad|mum|mom|husband|wife|boyfriend|girlfriend|uncles?|aunts?|nephews?|nieces?|grandfather|grandmother|grandpa|grandma|grandsons?|granddaughters?|king|queen|waiter|waitress|actor|actress|\w+man|\w+woman|priest|nun|monk)\b/i;
  var KIN = { grandfather: /^abuelos?$/, grandmother: /^abuelas?$/, grandpa: /^abuelos?$/, grandma: /^abuelas?$/, mother: /^(?:mamá|madre)s?$/, mum: /^mamás?$/, mom: /^mamás?$/, father: /^(?:papá|padre)s?$/, dad: /^papás?$/, brother: /^hermanos?$/, sister: /^hermanas?$/, son: /^hijos?$/, daughter: /^hijas?$/, uncle: /^tíos?$/, aunt: /^tías?$/, husband: /^(?:esposo|marido)s?$/, wife: /^(?:esposa|mujer)s?$/, boyfriend: /^novios?$/, girlfriend: /^novias?$/ };
  var PERS = 'abogado presidente profesor primo nieto amigo vecino doctor médico ingeniero director jefe cliente alumno compañero empleado vendedor secretario ministro escritor pintor arquitecto contador enfermero administrador conductor técnico investigador científico autor lector trabajador ganador inquilino propietario dueño psicólogo veterinario funcionario entrenador jugador pasajero socio invitado candidato desconocido extranjero cocinero niño chico hijo colombiano estudiante periodista colega paciente gerente policía artista dentista turista cantante representante agente joven bebé testigo'.split(' ');
  var INV = /^(?:estudiante|periodista|colega|paciente|gerente|policía|artista|dentista|turista|cantante|representante|agente|joven|bebé|testigo)$/;
  function femOf(w) { var x = w.replace(/s$/, ''), pl = w !== x && !/es$/.test(w) ? 's' : /ores$|es$/.test(w) && !/^(?:jefes|clientes|presidentes)$/.test(w) ? 'es' : '', b = pl === 'es' ? w.slice(0, -2) : pl ? x : w;
    var f = /o$/.test(b) ? b.slice(0, -1) + 'a' : /or$/.test(b) ? b + 'a' : /^(?:presidente|jefe|cliente)$/.test(b) ? b.slice(0, -1) + 'a' : null; return f && (pl ? f + 's' : f); }
  function personOf(w) { for (var i = 0; i < PERS.length; i++) { var p = PERS[i]; if (w === p || w === p + 's' || w === p + 'es' && /r$/.test(p)) return { m: true, inv: INV.test(p) }; } return null; }
  var GDET = { el: 'la', los: 'las', un: 'una', unos: 'unas', este: 'esta', estos: 'estas', ese: 'esa', esos: 'esas', aquel: 'aquella', aquellos: 'aquellas', nuestro: 'nuestra', nuestros: 'nuestras', otro: 'otra', otros: 'otras', mucho: 'mucha', muchos: 'muchas', pocos: 'pocas', todos: 'todas', algún: 'alguna', ningún: 'ninguna', primer: 'primera', doscientos: 'doscientas', trescientos: 'trescientas', cuatrocientos: 'cuatrocientas', quinientos: 'quinientas', seiscientos: 'seiscientas', setecientos: 'setecientas', ochocientos: 'ochocientas', novecientos: 'novecientas', mismo: 'misma', mismos: 'mismas', buen: 'buena', varios: 'varias', del: 'de la', al: 'a la', uno: 'una', mío: 'mía', míos: 'mías', tuyo: 'tuya', tuyos: 'tuyas', suyo: 'suya', suyos: 'suyas', solo: 'sola', solos: 'solas', tanto: 'tanta', tantos: 'tantas', cuántos: 'cuántas', cuánto: 'cuánta', dos: 'dos', tres: 'tres', cuatro: 'cuatro', cinco: 'cinco', seis: 'seis', siete: 'siete', ocho: 'ocho', nueve: 'nueve', diez: 'diez', mi: 'mi', tu: 'tu', su: 'su', mis: 'mis', tus: 'tus', sus: 'sus', cada: 'cada', nuevo: 'nueva', nuevos: 'nuevas', viejo: 'vieja' };
  function adjFem(w) {   // the feminine of an adjective or participle in the masculine, or null
    var A = PX().ADJ[w], F = PX().FORMS[w];
    if (A && A.g === 'm') { var f = /os$/.test(w) ? w.slice(0, -2) + 'as' : /o$/.test(w) ? w.slice(0, -1) + 'a' : /(?:or|ón|án|és)$/.test(w) ? w.normalize('NFD').replace(/[́]/g, '').normalize('NFC') + 'a' : null; return f && PX().ADJ[f] ? f : f && /[oa]s?$/.test(w) ? f : null; }
    if (F && F.some(function (r) { return r[0] === 'participio' && /^m/.test(r[1]); }) && /(?:ado|ido|to|cho|so)s?$/.test(w)) return w.replace(/o(s?)$/, 'a$1');
    if (!A && !(F && F.length) && !PX().NOUN[w] && /[^aeiouáéíóú][oa]?o(s?)$|[íi]o(s?)$/.test(w) && w.length > 4 && !/^(?:como|todo|todos|mismo|mismos|poco|pocos|mucho|muchos|solo|algo|nosotros|vosotros|ellos|otros|cuánto|cuántos|tanto|tantos|cuanto|ninguno|alguno|uno|dentro|centro|cuarto|quinto|sexto|séptimo|octavo|noveno|décimo|primero|segundo|tercero|pero|luego|cerca|pronto|claro|seguro|rápido|despacio|tampoco|también|medio|lejos|adentro|afuera|abajo|arriba|encima|tiempo|trabajo|dinero|libro|carro|perro|gato|niño|hijo|año|ejemplo|resto|caso|modo|precio|grupo|minuto|momento|cambio|metro|kilo|vaso|plato|banco|campo|cuerpo|pelo|cielo|suelo|piso|barrio|edificio|negocio|servicio|anuncio|silencio|espacio|juego|fuego|lago|amigo|vecino|estudio|médico|inicio|horario|calendario|salario|diario|usuario|vestido|helado|asado|pescado|mercado|pasado|lado|estado|resultado|cuidado|apellido|ruido|sonido|vestido|partido|sentido|contenido|marido)$/.test(w)) return w.replace(/o(s?)$/, 'a$1');
    return null;
  }
  var COP = /^(?:ser|estar|quedar|quedarse|parecer|sentirse|ponerse|verse|seguir|resultar|volverse)$/, IMPERS = /^(?:necesario|claro|cierto|obvio|lógico|bueno|malo|raro|extraño|importante|posible|imposible|probable|seguro|mejor|peor|verdad|normal|difícil|fácil|evidente|justo|injusto|increíble|preciso|conveniente|suficiente|natural|lo)$/;
  var CONCRETE = /^(?:comprar|llevar|vender|usar|poner|leer|cambiar|traer|dar|mandar|enviar|abrir|cerrar|perder|encontrar|comer|tomar|probar|pagar|pedir|guardar|buscar|devolver|prestar|regalar|necesitar|arreglar|lavar|limpiar|romper|escribir|imprimir|firmar|preparar|cocinar|subir|bajar|dejar|recibir|tirar|botar|terminar|cargar|recoger|empacar|elegir|escoger)$/;
  var NOUNSET = null;
  function NOUNS() {
    if (NOUNSET) return NOUNSET; NOUNSET = Object.create(null); var add = function (x) { var m = /^(?:el|la|los|las|un|una) (\S+)$/i.exec(String(x || '').trim()); if (m) { var w = m[1].toLowerCase(); NOUNSET[w] = 1; NOUNSET[w + (/[aeiouáéó]$/.test(w) ? 's' : 'es')] = 1; } };
    (window.VOCAB || []).forEach(function (v) { add(v.es); }); ((window.WORD_RANK || {}).words || []).forEach(function (v) { add(v.es); }); (window.DICT_EXTRA || []).forEach(function (v) { add(v.x); });
    'lunes martes miércoles jueves viernes sábado domingo sábados domingos enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre asado comienzo principio final fin inicio pasado futuro presente'.split(' ').forEach(function (w) { NOUNSET[w] = 1; });
    return NOUNSET;
  }
  function nounAt(ts, i) { var w = ts[i].w, N = PX().NOUN[w]; return !!N && !finAt(ts, i) && !/^(?:doble|mitad|resto|todo|nada|algo|tiempo|vez|veces|hoy|mañana|día|días|semana|año|años|mes|meses|hora|horas|lado|parte|centro|fondo)$/.test(w); }
  function genderForms(model, en) {
    var raw = String(en || ''), out = [];
    var ts = tokz(model), other = false;
    if (EN_G.test(raw)) {
      var rest = raw.replace(new RegExp(EN_G.source, 'gi'), function (w) { var k = KIN[w.toLowerCase().replace(/s$/, '')]; if (k && ts.some(function (t) { return k.test(t.w); })) { other = true; return ''; } return w; });
      if (EN_G.test(rest)) return out;
    }
    var names = raw.replace(/^[^A-Za-z]*\w+|[.?!:;]\s+\w+/g, '').match(/\b[A-Z][a-z]+/g) || [];
    if (names.some(function (n) { return !/^(?:I|English|Spanish|Colombian|Colombia|Irish|Ireland|Bogotá|Medellín|Cali|Cartagena|Mexico|Mexican|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Christmas|OK|Canada|Canadian|Spain|London)$/.test(n); })) return out;
    var persons = []; ts.forEach(function (t, i) { var p = personOf(t.w); if (p && i && GDET[ts[i - 1].w] != null) persons.push(i); });
    var cl = ts.some(function (t, i) { return /^(?:lo|la|los|las|él|ella|ellos|ellas)$/.test(t.w) && (/^(?:él|ella|ellos|ellas)$/.test(t.w) || finAt(ts, i + 1)); }) || ts.some(function (t) { return nonFin(t.w) && /(?:lo|la|los|las)$/.test(t.w) && !PX().NOUN[t.w]; });
    var flipAt = function (t2, i, to) { t2[i] = { w: to, p: t2[i].p, cap: t2[i].cap }; };
    if (persons.length === 1 && /^cliente/.test(ts[persons[0]].w) && persons[0] > 1 && /^(?:servicio|atención)$/.test(ts[persons[0] - 2].w)) persons = [];
    if (ts.some(function (t) { return /^(?:uno|otro|otros|unos|él|ellos|este|ese|aquel|estos|esos|aquellos)$/.test(t.w); })) persons = [];
    if (persons.length === 1 && !cl) {
      var i0 = persons[0], t2 = ts.map(function (t) { return { w: t.w, p: t.p, cap: t.cap }; }), ok = true, inv = personOf(ts[i0].w).inv;
      if (!inv) { var f0 = femOf(ts[i0].w); if (!f0) ok = false; else flipAt(t2, i0, f0); }
      for (var k = i0 - 1; k >= 0 && !ts[k].p; k--) { var g = GDET[ts[k].w]; if (g == null) break; flipAt(t2, k, g); }
      if (inv && t2.every(function (t, j) { return t.w === ts[j].w; })) ok = false;
      if (other && i0 && readings(ts[i0 - 1].w).concat(i0 > 1 ? readings(ts[i0 - 2].w) : []).some(function (r) { return COP.test(r.inf); })) ok = false;   // mi hermano es abogado: the predicate is his
      var mascNoun = ts.some(function (t, q) { return q !== i0 && nounAt(ts, q) && PX().NOUN[t.w].g === 'm'; });
      for (var j = i0 + 1; j < ts.length && ok; j++) {
        if (j === i0 + 1 && /^(?:mío|míos|tuyo|tuyos|suyo|suyos|nuestro|nuestros)$/.test(ts[j].w)) { flipAt(t2, j, GDET[ts[j].w]); continue; }
        var af = adjFem(ts[j].w); if (!af) continue;
        var pv = ts[j - 1].w; if (/^(?:he|has|ha|hemos|han|había|habían|habías|habíamos|haber|habría|hubiera|haya|habrá)$/.test(pv)) continue;
        if (j === i0 + 1 && /^(?:mío|míos|tuyo|tuyos|suyo|suyos|nuestro|nuestros)$/.test(ts[j].w)) { flipAt(t2, j, GDET[ts[j].w]); continue; }
        if (j === i0 + 1 || t2[j - 1].w !== ts[j - 1].w && j - 1 > i0 && adjFem(ts[j - 1].w)) { flipAt(t2, j, af); continue; }   // right after the noun
        var between = ts.slice(i0 + 1, j).some(function (t, q) { return PX().NOUN[t.w] && !finAt(ts, i0 + 1 + q); }), cop = false;
        if (between || nounAt(ts, j - 1) || ts[j + 1] && nounAt(ts, j + 1)) continue;   // it goes with another noun
        for (var b = j - 1; b > i0 && b >= j - 3; b--) { if (readings(ts[b].w).some(function (r) { return COP.test(r.inf) || r.inf === 'poner' && ts[b - 1] && ts[b - 1].w === 'se'; })) { cop = true; break; } if (!/^(?:muy|tan|más|menos|bastante|demasiado|poco|no|ya|todavía|súper|algo)$/.test(ts[b].w)) break; }
        if (cop && !other && !ts.some(function (t) { return /^(?:todos|ellos|nosotros|ustedes|uno)$/.test(t.w); })) { flipAt(t2, j, af); continue; }
        ok = false; break;
        if (!mascNoun || other) { ok = false; break; }   // nothing else it could agree with
      }
      /* nothing left that still points to a man: el de, los que, a participle before the noun (fueron seleccionados los ganadores) */
      if (ok && t2.some(function (t, j) { return /^(?:el|los)$/.test(t.w) && ts[j + 1] && /^(?:de|que|cual|cuales)$/.test(ts[j + 1].w); })) ok = false;
      var start = i0; while (start > 0 && t2[start - 1].w !== ts[start - 1].w) start--;
      if (ok && ts.slice(0, start).some(function (t, j) { return adjFem(t.w) && /(?:o|os)$/.test(t.w) && !(j && nounAt(ts, j - 1)) && !(ts[j + 1] && j + 1 < start && nounAt(ts, j + 1)) && !PX().NOUN[t.w] && !NOUNS()[t.w] && (PX().ADJ[t.w] || PX().FORMS[t.w] && PX().FORMS[t.w].some(function (r) { return r[0] === 'participio'; })); })) ok = false;
      if (ok) out.push(render2(t2));
    }
    /* the one, the other one, the cheapest: no noun says what it is, before it or after be */
    if (/\((?:the|a|an|of|about) [a-z ]+\)/i.test(raw) || EN_G.test(raw)) return out;
    var ONE = /\b(?:ones?|mine|yours|ours|theirs|hers|both)\b|\bthe (?:most|least|\w{3,}est)\b/i.test(raw), IT = /\bit\b|\bit's\b|\bthey\b|\bthey're\b|\bthem\b/i.test(raw);
    var t3 = ts.map(function (t) { return { w: t.w, p: t.p, cap: t.cap }; }), free = [];
    var STRICT = function (w) { if (NOUNS()[w] && !PX().ADJ[w]) return null; return PX().ADJ[w] && PX().ADJ[w].g === 'm' ? adjFem(w) : PX().FORMS[w] && PX().FORMS[w].some(function (r) { return r[0] === 'participio' && /^m/.test(r[1]); }) ? adjFem(w) : null; };
    var TRUEADJ = function (w) { return PX().ADJ[w] && PX().ADJ[w].g === 'm' ? adjFem(w) : null; };
    var verbHere = function (k) { return finAt(ts, k) && readings(ts[k].w).some(function (r) { return !(r.tense === 'presente' && r.person === 'yo'); }); };
    var CH = /^(?:más|menos|mejor|peor|mayor|menor|mismo|otro)$/, POS = function (k) { var t = ts[k]; return !t || ts[k - 1].p || /^(?:de|que|y|o|pero|para|por|en|con|a|sin|al|del)$/.test(t.w) || verbHere(k) || CLW.test(t.w) && ts[k + 1] && verbHere(k + 1); };
    var copAt = function (b) { return readings(ts[b].w).some(function (r) { return (COP.test(r.inf) || r.inf === 'poner' && b && ts[b - 1].w === 'se') && /él\/ella|ellos/.test(r.person); }); };
    ts.forEach(function (t, i) {
      var w = t.w, nx = ts[i + 1], pv = i ? ts[i - 1].w : '';
      if (/^(?:el|los|un|uno|unos|otro|otros|este|estos|ese|esos|aquel|aquellos|mío|míos|tuyo|tuyos|suyo|suyos|nuestro|nuestros|todos|mismo)$/.test(w) && !(pv === 'lo' || w === 'todos' && pv !== 'de' || w === 'mismo' && pv !== 'el')) {
        var k = i + 1; while (ts[k] && !ts[k - 1].p && (CH.test(ts[k].w) || TRUEADJ(ts[k].w))) k++;
        if (/^(?:el|los|un|unos)$/.test(w) && k === i + 1 && !(ts[k] && /^(?:de|que)$/.test(ts[k].w)) || !ONE) return;
        if (!POS(k)) return;
        free.push(i); for (var q = i + 1; q < k; q++) if (TRUEADJ(ts[q].w) || /^(?:otro|mismo)$/.test(ts[q].w)) free.push(q);
        return;
      }
      if (!IT) return;
      if (w === 'lo' && nx && finAt(ts, i + 1) && readings(nx.w).some(function (r) { return CONCRETE.test(r.inf.replace(/se$/, '')); })) free.push(i);
      if (/(?:ar|er|ir|ndo)lo$/.test(w) && readings(w.slice(0, -2)).concat(/r$/.test(w.slice(0, -2)) ? [{ inf: w.slice(0, -2) }] : []).some(function (r) { return CONCRETE.test(r.inf); })) free.push(i);
      var af = STRICT(w); if (af && free.indexOf(i) < 0) {
        for (var b = i - 1; b >= Math.max(0, i - 3); b--) { if (copAt(b)) { if (!IMPERS.test(w) && !(nx && (/^(?:que|de|para|en|con|por|a)$/.test(nx.w) && !(nx.w === 'que' && /^(?:más|menos)$/.test(ts[i - 1].w)) || nonFin(nx.w) && !NOUNS()[nx.w]))) free.push(i); break; } if (!/^(?:muy|tan|más|menos|bastante|demasiado|un|poco|no|ya|todavía|súper|algo|igual|siempre)$/.test(ts[b].w)) break; }
      }
    });
    if (!free.length) return out;
    var last = Math.max.apply(null, free), DETN = /^(?:el|la|los|las|un|una|unos|unas|mi|tu|su|mis|tus|sus|este|esta|ese|esa|estos|estas|esos|esas|aquel|aquella|nuestro|nuestra|nuestros|nuestras|del|al)$/;
    var nounish = function (i) { var t = ts[i]; if (free.indexOf(i) >= 0 || CH.test(t.w) || /^(?:poco|mucho|algo|nada|todo|más|menos|tan|muy|bastante)$/.test(t.w)) return false; if (i > 0 && DETN.test(ts[i - 1].w) && free.indexOf(i - 1) < 0 && !/^(?:de|que)$/.test(t.w)) return true; if (STRICT(t.w)) return false; return NOUNS()[t.w] || PX().NOUN[t.w] && !finAt(ts, i) || i > 0 && DETN.test(ts[i - 1].w) && free.indexOf(i - 1) < 0 && !finAt(ts, i) && !/^(?:doble|mitad|resto|triple|de|que)$/.test(t.w); };
    for (var i = 0; i < ts.length; i++) {
      if (!nounish(i) || /^(?:doble|mitad|resto|triple)$/.test(ts[i].w)) continue;
      if (i < last) return out;   // a noun before: it may be what the word stands for
      var vk = DETN.test(ts[i - 1].w) ? i - 2 : i - 1; if (vk >= 0 && copAt(vk)) return out;   // es un carro barato
    }
    if (ts.some(function (t, i) { return t.w === 'lo' && free.indexOf(i) < 0 && ts[i + 1] && finAt(ts, i + 1); })) return out;
    if (ts.some(function (t, i) { return /^(?:el|los|estos|esos|uno|otros|todos)$/.test(t.w) && free.indexOf(i) < 0 && !(ts[i + 1] && (NOUNS()[ts[i + 1].w] || PX().NOUN[ts[i + 1].w] || /^(?:doble|triple|mitad|resto)$/.test(ts[i + 1].w))); })) return out;
    if (ts.some(function (t) { return /^(?:eso|esto|aquello|todo|nada|algo)$/.test(t.w); }) && free.some(function (i) { return !GDET[ts[i].w] && ts[i].w !== 'lo' && !/lo$/.test(ts[i].w); })) return out;
    if (ts.some(function (t, i) { return free.indexOf(i) < 0 && /os?$/.test(t.w) && (STRICT(t.w) || adjFem(t.w) && !NOUNS()[t.w]) && !(i && nounish(i - 1)) && !(ts[i + 1] && nounish(i + 1)); })) return out;
    /* a masculine adjective left behind with no noun to agree with */
    if (ts.some(function (t, i) { return free.indexOf(i) < 0 && STRICT(t.w) && !(i && nounish(i - 1)) && !(ts[i + 1] && nounish(i + 1)); })) return out;
    free.forEach(function (i) { var w = ts[i].w; var to = GDET[w] || (w === 'lo' ? 'la' : /lo$/.test(w) ? w.slice(0, -2) + 'la' : STRICT(w) || adjFem(w)); if (to) t3[i] = { w: to, p: ts[i].p }; });
    out.push(render2(t3));
    return out;
  }
  var GKEY = function (w) { return w.replace(/^(?:el|la)$/, 'L').replace(/^(?:los|las)$/, 'LS').replace(/^(?:un|una|uno)$/, 'U').replace(/^del$/, 'de L').replace(/^al$/, 'a L').replace(/(?:[oae]|esa)(s|es)?$/, '*$1').replace(/or\*?$/, 'or*').replace(/^l\*$/, 'L'); };
  function bag(s, gk) { return tk2(s).map(gk ? GKEY : function (x) { return x; }).join(' ').split(' ').sort().join(' '); }
  function tk2(s) { return fold(s).split(' ').filter(Boolean); }
  function reshaped(tries, ms, en, match) {
    var out = null;
    tries.some(function (g) {
      var gb = bag(g), gk = bag(g, true), gf = tk2(g).join(' ');
      ms.some(function (m) {
        if (bag(m, true) !== gk) return false;
        var forms = bag(m) === gb ? [m] : genderForms(m, en).filter(function (x) { return bag(x) === gb; });
        if (!forms.length) return false;
        var seen = {}, cands = [];
        forms.forEach(function (f) {
          cands.push(f);
          sentencesOf(f).forEach(function (sx) {
            var ts = tokz(sx.text), one = [].concat(clauseMoves(ts), phraseMoves(ts), subjectMoves(ts));
            one.forEach(function (o) { var t2 = tokz(o); [o].concat(phraseMoves(t2), subjectMoves(t2), clauseMoves(t2)).forEach(function (o2) { cands.push(sx.pre + o2 + sx.post); }); });
          });
        });
        cands.some(function (c) {
          var cf = tk2(c).join(' '); if (cf !== gf || seen[cf]) return false; seen[cf] = 1;
          var r; try { r = match(g, [c]); } catch (e) { r = null; } if (r && r.pass) { out = r; return true; } return false;
        });
        return !!out;
      });
      return !!out;
    });
    return out;
  }
  /* each sentence of a model, with what stands before and after it */
  function sentencesOf(s) { var parts = String(s).match(/[^.?!]+[.?!]*/g) || [s], out = []; parts.forEach(function (p, i) { out.push({ pre: parts.slice(0, i).join(' ') + ' ', text: p, post: ' ' + parts.slice(i + 1).join(' ') }); }); return out; }
  /* single words: the same place, the same gender, nothing else */
  var ONE = { 'acá': 'aquí', 'aún': 'todavía', 'autobús': 'bus', departamento: 'apartamento', auto: 'carro' };
  function oneSame(given, list) {
    var f = function (w) { w = String(w).trim().toLowerCase().replace(/[.!?¡¿]/g, ''); return ONE[w] || w; }, g = f(given);
    return list.some(function (m) { return f(m) === g; });
  }
  /* what the matcher says of a miss: a word that differs is not proved wrong */
  function hintText(h, given) {
    var num = /^We had a different word where you wrote "?(\d+)"?\.?$/.exec(h), w = num && String(given || '').indexOf(num[1]) < 0 && /(?:^|[^\p{L}])(mil|cien|ciento|\p{L}*cientos|\p{L}*cientas|quinientos|uno?|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|veint\p{L}+|dieci\p{L}+|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|mill(?:ón|ones))(?!\p{L})/iu.exec(given); if (w) return hintText('We had a different word where you wrote "' + w[1] + '"');   // the learner's own word, not the figure the matcher made of it
    var m = /^We had a different word where you wrote "?([^"]*?)"?\.?$/.exec(h);
    if (m) return isWordAsTyped(m[1].toLowerCase()) ? 'The model has another word where you wrote "' + m[1] + '". Yours may be right too.' : h;
    m = /^Check the article: (agua|águila|alma|arma|área|aula|hacha|hambre|ala|asma|ancla|arpa|ave) is masculine/.exec(h); if (m) return 'Check the article: ' + m[1] + ' is feminine, but takes el or un right before it.';
    m = /^Check the article: (\S+) is (?:masculine|feminine)/.exec(h); if (m && !(window.EsProof && (window.EsProof.build(), window.EsProof._.NOUN[m[1].toLowerCase()]))) return 'Check the endings: masculine or feminine, one or more? All of them have to agree.';
    if (/^With gustar, the verb agrees with the thing you like/.test(h) && !/gust|encant|fascin|interes/i.test(String(given || ''))) return 'With doler, gustar and the like, the verb agrees with what hurts or pleases: one or more than one?';
    m = /^There's an extra word: (.*?)\.?$/.exec(h); if (m) return 'The model does not have ' + m[1] + '.';
    return h;
  }
  /* a missing ñ is a typing slip like a missing accent: accepted with a note that names it, unless the plain spelling is itself another word */
  /* where the matcher can only point, say what the miss is: two verbs swapped, a past before a past, si with the conditional, an accent that the subject hides */
  function betterNote(given, it, note) {
    var forms = [it.x].concat(it.alts || []).reduce(function (a, p) { return a.concat(expand(p)); }, []), g = words(given).map(function (t) { return t.w; });
    var fin = function (ws) { return ws.filter(function (w) { return readings(w).some(function (r) { return !/^(?:gerundio|participio|infinitivo)$/.test(r.tense); }) && !/^(?:como|para|sobre|entre|bajo|nada|uno|una|todo|casa|cosa)$/.test(w); }); };
    var best = forms.map(function (f) { return words(f).map(function (t) { return t.w; }); }).sort(function (a, b) { return Math.abs(a.length - g.length) - Math.abs(b.length - g.length); })[0] || [];
    var gv = fin(g), mv = fin(best);
    /* one word differs from a model: say what that word's mistake is, the verb before the ending (vive for vives, llueve for llueva, también for tampoco, salo, inglés) */
    var GENERIC = /^(?:We had a different word|The model has another word|Look again at|Check the spelling|Check the ending: it has to agree|Check the verb ending|Check the subject|"[^"]+" is not)/;
    if (!note || GENERIC.test(note)) {
      var cueEn = String(it.en || '');
      if (/\(to (?:a friend|your (?:son|daughter|brother|sister|mum|dad|cousin))|\(informal\)/i.test(cueEn) && g.indexOf('usted') >= 0 && !forms.some(function (f) { return /(?<!\p{L})usted(?!\p{L})/iu.test(f); })) return 'To a friend, Spanish uses tú, not usted.';
      if (/\((?:formal|polite)\)|\(to someone you call usted\)/i.test(cueEn) && g.indexOf('tú') >= 0 && !forms.some(function (f) { return /(?<!\p{L})tú(?!\p{L})/iu.test(f); })) return 'This one is formal: use usted, not tú.';
      if (g.indexOf('usted') >= 0 && g.some(function (w) { return readings(w).some(function (r) { return r.person === 'tú' && r.tense !== 'imperativo'; }) && !readings(w).some(function (r) { return r.person !== 'tú'; }); })) return 'With usted the verb takes the él or ella form: ¿Cómo está usted?, usted vive.';
      var one = null; forms.forEach(function (f) { var m = words(f).map(function (t) { return t.w; }); if (one || m.length !== g.length) return; var d = []; m.forEach(function (w, i) { if (w !== g[i]) d.push(i); }); if (d.length === 1) one = [g[d[0]], m[d[0]]]; });
      if (one && E.deaccent(one[0]) !== E.deaccent(one[1])) { var wn = wordNote(one[0], [one[1]]); if (wn) return wn; }
    }
    if (/different order/.test(note) && gv.length > 1 && gv.slice().sort().join() === mv.slice().sort().join() && gv.join() !== mv.join()) return 'Two verbs have changed places. Which one goes with which part?';
    var cond = function (w) { return readings(w).some(function (r) { return r.tense === 'condicional'; }); };
    for (var i = 0; i < g.length; i++) if (g[i] === 'si' && g.slice(i + 1, i + 4).some(cond) && !forms.some(function (f) { return /(?<!\p{L})si(?!\p{L})(?:\s+\p{L}+){0,3}?\s+\p{L}+(?:ría|rías|ríamos|rían)(?!\p{L})/iu.test(f); })) return 'After si, never the conditional: si tuviera (an idea), si tengo (real).';
    if (forms.some(function (f) { return /(?<!\p{L})(?:había|habías|habíamos|habían)\s+\p{L}+(?:ado|ido|to|cho|so)(?!\p{L})/iu.test(f); }) && !/(?<!\p{L})hab[ií]a/i.test(given) && g.some(function (w) { return readings(w).some(function (r) { return r.tense === 'preterito'; }); })) return 'Which past? This happened before another past: había + participle.';
    /* como esta usted: put the accents of the model back and try again */
    var acc = {}; forms.forEach(function (f) { words(f).forEach(function (t) { acc[E.deaccent(t.w)] = t.w; }); });
    var mended = String(given).replace(/[\p{L}\p{M}]+/gu, function (w) { var k = acc[E.deaccent(w.toLowerCase())]; return k && k !== w.toLowerCase() && E.deaccent(k) === w.toLowerCase() ? k : w; });
    if (mended !== given) { var r2 = grade0(mended, it); if (r2.ok) { var off = words(given).filter(function (t) { return acc[E.deaccent(t.w)] && acc[E.deaccent(t.w)] !== t.w; }).map(function (t) { return t.w; }); return 'Only the accents are off, and here they change the word: look at ' + off.slice(0, 2).map(function (w) { return '"' + w + '"'; }).join(' and ') + '.'; } }
    /* malgrado, ancora: not a Spanish word */
    var odd = words(given).filter(function (t) { return t.w.length > 3 && !isWordAsTyped(t.w) && !/^\p{Lu}/u.test(given.slice(t.start, t.start + 1)) && !forms.some(function (f) { return E.deaccent(f.toLowerCase()).indexOf(E.deaccent(t.w).slice(0, 4)) >= 0; }); })[0];
    if (odd && /another word|small word|not needed|Look again at/.test(note)) return '"' + odd.w + '" is not in our word list. Check the spelling; if it is a real word, yours may be right too.';
    return note;
  }
  function grade(given, it) {
    var r = grade1(given, it); if (!r.ok) { try { r.note = betterNote(given, it || {}, r.note || ''); } catch (e) { /* keep the first note */ } } return r;
  }
  function grade1(given, it) {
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
    _reshape: { segs: function (s) { var t = tokz(s); return segs(t).segs.map(function (g) { return g.map(function (k) { return t[k].w; }).join(' '); }); }, genderForms: genderForms, phraseMoves: function (s) { return phraseMoves(tokz(s)); }, clauseMoves: function (s) { return clauseMoves(tokz(s)); }, subjectMoves: function (s) { return subjectMoves(tokz(s)); } },
    conj: conj, fold: fold, strip: strip, expand: expand, smallKind: smallKind, isVerb: isVerb, grade: grade, words: words, lookup: lookup, check: check, voices: voices,
    proofNote: 'spelling, agreement and a set of common mistakes with verbs and prepositions',
    proof: function (text) { return window.EsProof ? window.EsProof.proof(text) : []; }
  };
})();
