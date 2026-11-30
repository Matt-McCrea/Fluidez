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
      return { ok: true, near: true, note: 'Right, but mind the accent: ' + want + '.' };
    }
    /* right verb, wrong form: say what the typed form is */
    var typed = readings(g), want0 = readings(String(list[0]).trim().toLowerCase());
    if (typed.length && want0.length && typed.some(function (t) { return want0.some(function (w) { return w.inf === t.inf; }); })) {
      var t0 = typed[0];
      return { ok: false, near: false, note: 'Right verb, other form: "' + given.trim() + '" is ' + tenseName(t0.tense).toLowerCase() + ', ' + (PERSON_EN[t0.person] || t0.person) + '.' };
    }
    return { ok: false, near: false, note: '' };
  }
  function grade(given, it) {
    it = it || {}; given = String(given == null ? '' : given);
    var x = it.x == null ? '' : String(it.x), alts = it.alts || [], M = LIB().match;
    var plain = expand(x).concat(alts.reduce(function (a, p) { return a.concat(expand(p)); }, []));
    var single = plain.every(function (p) { return !/\s/.test(String(p).replace(/^[¿¡]+|[?!.¡¿]+$/g, '').trim()); });
    if (single || !M || !M.matchTranslation) return gradeWord(given, plain);
    var res, all = expand(x), more = alts.reduce(function (a, p) { return a.concat(expand(p)); }, all.slice(1));
    try { res = M.matchTranslation(given, { es: all[0], en: it.en || '', accept: more }, { accents: 'lenient' }); }
    catch (e) { return gradeWord(given, plain); }
    var say = function (h) { return String(h || '').replace(/\*([^*]+)\*/g, '"$1"'); };
    if (res.pass) return { ok: true, near: !!res.near, note: say(res.note || (res.near && res.hint ? res.hint : '')) };
    return { ok: false, near: false, note: say(res.hint) };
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
    if (S && S.searchEntries && out.length < 12) {
      var found = S.searchEntries(entryList().filter(function (e) { return true; }), q);
      for (var i = 0; i < found.length && out.length < 12; i++) {
        var f = found[i], k = String(f.x).replace(/^(el|la|los|las|un|una)\s+/i, '');
        if (seen[k] || (f.verb && seen[f.verb.inf])) continue; seen[k] = true;
        var item = { x: f.x, en: f.enT, info: /^(el|un)\s/i.test(f.x) ? 'masculine noun' : (/^(la|una)\s/i.test(f.x) ? 'feminine noun' : (f.phrase ? 'phrase' : (f.verb ? 'verb' : ''))) };
        if (f.verb) { var tb = verbTable(f.verb.inf, 'presente'); if (tb) item.table = tb; }
        out.push(item);
      }
      /* searchEntries keeps the query out of an empty list; a query that matches nothing returns [] */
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

  window.ES_LANG = {
    code: 'es', name: 'Spanish', dir: 'ltr', bcp: 'es-CO',
    practice: { url: '../../juegos/', name: 'Juegos' },
    accents: ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'],
    fold: fold, strip: strip, grade: grade, words: words, lookup: lookup, check: check, voices: voices,
    proof: function (text) { return window.EsProof ? window.EsProof.proof(text) : []; }
  };
})();
