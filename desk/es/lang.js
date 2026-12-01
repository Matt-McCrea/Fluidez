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
  function grade0(given, it) {
    it = it || {}; given = String(given == null ? '' : given);
    var x = it.x == null ? '' : String(it.x), alts = it.alts || [], M = LIB().match;
    var plain = expand(x).concat(alts.reduce(function (a, p) { return a.concat(expand(p)); }, []));
    var single = plain.every(function (p) { return !/\s/.test(String(p).replace(/^[¿¡]+|[?!.¡¿]+$/g, '').trim()); });
    if (single || !M || !M.matchTranslation) return gradeWord(given, plain);
    var res, all = expand(x), more = alts.reduce(function (a, p) { return a.concat(expand(p)); }, all.slice(1));
    try { res = M.matchTranslation(given, { es: all[0], en: it.en || '', accept: more }, { accents: 'lenient' }); }
    catch (e) { return gradeWord(given, plain); }
    var say = function (h) { return String(h || '').replace(/\*([^*]+)\*/g, '"$1"'); };
    if (!res.pass) { var syn = synonyms(given, plain); if (syn) return { ok: true, near: true, note: syn }; }
    if (res.pass) return { ok: true, near: !!res.near, note: say(res.note || (res.near && res.hint ? res.hint : '')) };
    return { ok: false, near: false, note: say(res.hint) };
  }

  /* a missing ñ is a typing slip like a missing accent: accepted with a note that names it, unless the plain spelling is itself another word */
  /* a word with the same meaning in the same place is right too: autobús for bus, entero for completo */
  var gloss = null;
  function glossOf(w) {
    if (!gloss) { gloss = Object.create(null); entryList().forEach(function (e) { if (e.verb || e.phrase) return; var k = fold(e.x).replace(/^(el|la|los|las|un|una) /, ''); if (k.indexOf(' ') >= 0) return; String(e.enT).toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,/]/).forEach(function (g) { g = g.trim().replace(/^(a|an|the|to) /, ''); if (g.length > 2) (gloss[k] = gloss[k] || []).push(g); }); }); }
    var k0 = fold(w); return gloss[k0] || gloss[k0.replace(/s$/, '')] || gloss[k0.replace(/es$/, '')] || gloss[k0.replace(/a$/, 'o')] || gloss[k0.replace(/as$/, 'o')] || null;
  }
  function synonyms(given, list) {
    var g = fold(given).split(' '); if (g.length < 3) return '';
    for (var i = 0; i < list.length; i++) {
      var m = fold(list[i]).split(' '); if (m.length !== g.length) continue; var diff = []; for (var j = 0; j < m.length; j++) if (m[j] !== g[j]) diff.push(j);
      if (diff.length !== 1) continue; var a = glossOf(g[diff[0]]), b = glossOf(m[diff[0]]); if (!a || !b) continue;
      var ea = /as?$/.test(g[diff[0]]) === /as?$/.test(m[diff[0]]), pa = /s$/.test(g[diff[0]]) === /s$/.test(m[diff[0]]);
      if (pa && (ea || diff[0] === m.length - 1) && a.some(function (x) { return b.indexOf(x) >= 0; })) return 'Right. The model has "' + m[diff[0]] + '", which means the same here.';
    }
    return '';
  }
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
  var lexemes = null;
  function lexList() {
    if (lexemes) return lexemes;
    lexemes = [];
    (window.VOCAB || []).forEach(function (w) {
      if (!w || !w.es || !w.en) return;
      var g = /^(el|un)\s/i.test(w.es) ? 'm' : (/^(la|una)\s/i.test(w.es) ? 'f' : undefined);
      lexemes.push({ es: w.es, en: w.en, pos: g ? 'noun' : undefined, gender: g });
    });
    (window.VERBS || []).forEach(function (w) { if (w && w.inf && w.en) lexemes.push({ es: w.inf, en: w.en, pos: 'verb' }); });
    return lexemes;
  }
  function plainHow(h) { return String(h || '').replace(/\bpreterite\b/gi, 'past').replace(/\bimperfect\b/gi, 'past, ongoing').replace(/\bpresent subjunctive\b/gi, 'subjunctive'); }
  function verbTable(inf, tense) {
    var S = LIB().search; if (!S) return null;
    var cells = S.cellsFor(inf, tense); if (!cells.length) return null;
    var rows = S.shownPersons(tense).map(function (p) { return [p.label, cells[p.idx] || '']; });
    return { head: [tenseName(tense), ''], rows: rows };
  }
  function verbEntries(q, out, seen) {
    var S = LIB().search; if (!S || !S.findVerbs) return;
    S.findVerbs(q, 4).forEach(function (m) {
      var v = m.verb, key = v.inf; if (seen[key]) return; seen[key] = true;
      var hit = m.hits && m.hits[0], tense = hit ? hit.tense : 'presente', info = 'verb';
      if (m.via === 'form' && hit) {
        info = '"' + hit.form + '" is ' + tenseName(hit.tense).toLowerCase() + ', ' + (PERSON_EN[hit.person] || hit.person);
        if (m.hits.length > 1) info += ' (also ' + m.hits.slice(1, 3).map(function (h) { return tenseName(h.tense).toLowerCase() + ', ' + (PERSON_EN[h.person] || h.person); }).join('; ') + ')';
      } else if (/se$/.test(v.inf)) info = 'reflexive verb';
      var e = { x: v.inf, en: v.en, info: info };
      var tb = verbTable(v.inf, tense); if (tb) e.table = tb;
      out.push(e);
    });
  }
  var PART = { gerundio: 'the "-ing" form (gerund)', participio: 'the past participle' };
  function participleEntries(q, out, seen) {
    var P = window.EsProof && window.EsProof._; if (!P) return;
    var w = q.toLowerCase(), r = (P.FORMS[w] || []).filter(function (x) { return PART[x[0]]; })[0];
    if (!r || seen[r[2]]) return; var v = (window.VERBS || []).filter(function (x) { return x.inf === r[2]; })[0]; if (!v) return;
    seen[r[2]] = true;
    var e = { x: v.inf, en: v.en, info: '"' + q + '" is ' + PART[r[0]] + ' of ' + v.inf }, tb = verbTable(v.inf, 'presente'); if (tb) e.table = tb; out.push(e);
  }
  function lookup(q) {
    q = String(q || '').trim().replace(/^[¿¡"“«(]+|[?!.,;:"”»)]+$/g, ''); if (!q) return [];
    var out = [], seen = {}, single = !/\s/.test(q), S = LIB().search, G = LIB().gloss, g = null;
    if (single && G && G.resolveGloss) {
      try { g = G.resolveGloss(q, { lexemes: lexList(), gloss: [] }); } catch (e) { g = null; }
    }
    if (single) { if (window.EsProof) window.EsProof.build(); verbEntries(q, out, seen); participleEntries(q, out, seen); }
    if (g && !g.name) {
      var base = g.es, bare = String(base).replace(/^(el|la|los|las|un|una)\s+/i, '');
      if (!seen[bare]) {
        seen[bare] = true; var info = plainHow(g.how);
        var gen = /^(el|un)\s/i.test(base) ? 'masculine noun' : (/^(la|una)\s/i.test(base) ? 'feminine noun' : '');
        if (!info) info = gen; else if (gen && info.indexOf('noun') < 0) info = info + '; ' + gen;
        out.unshift({ x: base, en: g.en, info: info });
      }
    }
    /* exact meanings first, then whole words, never letters inside words */
    var nq = fold(q).replace(/^to /, ''), scored = [];
    if (nq.length > 1) entryList().forEach(function (e) {
      var raw = String(e.enT).toLowerCase(), list = raw.replace(/\([^)]*\)/g, '').split(/[;,/]/).map(function (t) { return fold(t).replace(/^(to|a|an|the) /, ''); }), es = fold(e.x).replace(/^(el|la|los|las|un|una) /, ''), sc = 0;
      if (es === nq) sc = 120; else if (list[0] === nq) sc = 100; else if (list.indexOf(nq) >= 0) sc = 90; else if ((' ' + fold(raw) + ' ').indexOf(' ' + nq + ' ') >= 0) sc = 45 - Math.min(30, raw.length / 3); else if ((' ' + es + ' ').indexOf(' ' + nq + ' ') >= 0) sc = 40 - Math.min(30, es.length / 2); else if (nq.length > 3 && es.indexOf(nq) === 0) sc = 20 - Math.min(15, es.length - nq.length);
      if (sc > 0) scored.push({ s: sc + (e.phrase ? -3 : 0), e: e });
    });
    scored.sort(function (x, y) { return y.s - x.s; });
    for (var i = 0; i < scored.length && out.length < 12; i++) {
      var f = scored[i].e, k = String(f.x).replace(/^(el|la|los|las|un|una)\s+/i, '');
      if (seen[k] || (f.verb && seen[f.verb.inf])) continue; seen[k] = true;
      var item = { x: f.x, en: f.enT, info: f.note || (/^(el|un)\s/i.test(f.x) ? 'masculine noun' : (/^(la|una)\s/i.test(f.x) ? 'feminine noun' : (f.phrase ? 'phrase' : (f.verb ? 'verb' : '')))) };
      if (f.verb) { var tb = verbTable(f.verb.inf, 'presente'); if (tb) item.table = tb; }
      out.push(item);
    }
    return out.slice(0, 12);
  }

  /* ---- writing checks ---- */
  function check(c, text) {
    if (c.type === 'question') return { pass: /[¿?]/.test(text), detail: '' };
    try {
      var r = CH.evaluate(c, E.analyzeSentence(String(text || '')), String(text || ''));
      return { pass: !!r.pass, detail: String(r.detail || '').replace(/<[^>]+>/g, '') };
    } catch (e) { return { pass: true, detail: '' }; }
  }

  /* ---- who speaks: the names that open a story line, to a voice ---- */
  var F = 'Vale Mariana Gloria Lucía Clemencia Eulalia Fabiola Camila Beatriz Nelly Señora Ana_Rita Mujer Leonor Vendedora Empleada Paola Jenny Luz_Dary Enfermera Pilar Doña_Marta Abuela Marta Mamá Chica Operadora Señorita Profesora Amiga Rosa Begoña Secretaria Presentadora Historiadora'.split(' ');
  var M = 'Tomás Hernando Simón Yesid Jhon_Fredy Uribe Wilson Duarte Vendedor Tío Efraín Ramiro Salcedo Libardo Hombre Benavides Pinzón Empleado Lozano Osorio Inspector Aurelio Señor Técnico Arciniegas Álvaro Gildardo Mateo Mauricio Taxista Patrón Chepe Conductor Germán Muchacho Abogado Chucho Concejal Dueño Comisario Wílmer Doctor_Mejía Portero Escritor'.split(' ');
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
  var conj = {
    list: function () { return (window.VERBS || []).map(function (v) { return { inf: v.inf, en: v.en }; }); },
    find: function (q) {
      q = String(q || '').trim().toLowerCase(); if (!q) return [];
      var out = [], seen = {}, pq = plain(q).replace(/^to /, ''), V = window.VERBS || [];
      function add(v, form) { if (!seen[v.inf] && out.length < 30) { seen[v.inf] = 1; var o = { inf: v.inf, en: v.en }; if (form) o.form = form; out.push(o); } }
      V.forEach(function (v) { if (plain(v.inf) === pq) add(v); });
      try { (E.analyzeToken(q) || []).forEach(function (a) { var v = E.verbByInf(a.inf); if (v) add(v, a.form); }); } catch (e) { /* none */ }
      V.forEach(function (v) { if (plain(v.inf).indexOf(pq) === 0) add(v); });
      var re = new RegExp('(^|[^a-z])' + pq.replace(/[^a-z ]/g, '') + '([^a-z]|$)');
      if (/^[a-z ]+$/.test(pq) && pq.length > 1) V.forEach(function (v) { if (re.test(String(v.en).toLowerCase())) add(v); });
      return out;
    },
    tables: function (inf) {
      var v = E.verbByInf(inf); if (!v) return [];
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
