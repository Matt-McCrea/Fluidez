/* DESK Spanish proofreader: deterministic, quiet when unsure.
 * proof(text) -> [{start, end, msg}], sorted by start. No network, no AI.
 * Needs window.ENGINE, window.VERBS, window.VOCAB (data/verbs.js, vocab.js, js/engine.js).
 * Optional: IDIOMS, CONNECTORS, WORD_RANK widen the list of words it trusts.
 * Every rule fires only when its pattern is certain; an unknown word is never "wrong" by itself. */
(function () {
  'use strict';
  var E = window.ENGINE;
  var built = false;
  var WORDS = Object.create(null);      // exact lower-case spelling -> 1 (non-verb words the app knows)
  var FORMS = Object.create(null);      // exact spelling -> [[tense, person, inf], ...]
  var FOLD = Object.create(null);       // folded spelling -> {exact spelling: 1}
  var NOUN = Object.create(null);       // spelling -> {g:'m'|'f'|null, n:'s'|'p'|null}
  var ADJ = Object.create(null);        // spelling -> {g, n}
  var FREQ = Object.create(null);       // common word forms from subtitles (data/words.js): only used to avoid doubting real words
  var ADJNOUN = Object.create(null);    // adjectives the vocabulary lists with an article (el simpático): not nouns here
  var NONVERB = Object.create(null);    // words that are surely not verbs in this use (pronouns, preps, nouns...)

  var IND = { presente: 1, preterito: 1, imperfecto: 1, futuro: 1, condicional: 1, perfecto: 1, plusc: 1, futperf: 1, condperf: 1 };
  var SUBJ = { presubj: 1, impsubj: 1, perfsubj: 1, pluscsubj: 1 };

  var SMALL = ('el la los las un una unos unas lo al del de a en con sin por para sobre entre hacia hasta desde tras ante bajo contra durante mediante ' +
    'y e o u ni pero sino que si no ni como cuando donde mientras aunque porque pues luego entonces ya aun todavia tampoco muy menos tan tanto mucho poco bastante demasiado casi solo ' +
    'yo tu el ella usted nosotros nosotras vosotros vosotras ellos ellas ustedes me te se nos os le les mi mis tus su sus nuestro nuestra nuestros nuestras vuestro vuestra ' +
    'este esta esto estos estas ese esa eso esos esas aquel aquella aquello aquellos aquellas ' +
    'que quien quienes cual cuales cuanto cuanta cuantos cuantas cuando donde adonde como ' +
    'uno dos tres cuatro cinco seis siete ocho nueve diez cien ciento mil millon ' +
    'otro otra otros otras mismo misma mismos mismas todo toda todos todas cada algo alguien alguno alguna algunos algunas ninguno ninguna nada nadie varios varias ambos ambas ' +
    'hoy ayer ahora antes despues siempre nunca jamas bien mal mejor peor mayor menor cerca lejos arriba abajo dentro fuera encima debajo delante detras ' +
    'si no gracias hola vale ok').split(' ');
  /* accented small words that are right as they are */
  var SMALL_ACC = 'él tú mí sí más qué quién quiénes cuál cuáles cuánto cuánta cuántos cuántas cuándo dónde adónde cómo también tampoco así aún sólo allá acá allí ahí aquí está están estás estáis será habrá más adiós'.split(' ');

  var NO_EL_FEM = 'agua águila alma arma área aula hacha hambre ala asma hada ancla arpa ave aya alba ansia águila haba'.split(' ');
  var DUAL = 'jurado juez fiscal auxiliar extra fa tranvía gestión capital guía policía orden frente cura corte coma parte radio mar final margen moral editorial terminal cometa pendiente cólera vocal trompeta cámara mañana pavo clave cólera lente puente doctor cabo cuenta'.split(' ');
  var INVAR_NOUN = /(s|x)$/;
  var COLLECTIVE = 'gente familia policía mayoría mitad grupo gente multitud equipo pareja población clase'.split(' ');
  var PERSON_END = /(nte|ista)s?$/;
  var PERSON_ISH = /(nte|ista|dor|dora|or|ora|ores|oras|ntes|istas)$/;
  var PERSON_FREE = 'joven colega testigo juez jefe miembro soldado cliente turista pianista guía policía artista presidente estudiante paciente'.split(' ');
  var PREP = { a: 1, de: 1, del: 1, al: 1, en: 1, con: 1, sin: 1, por: 1, para: 1, sobre: 1, entre: 1, hacia: 1, hasta: 1, desde: 1, tras: 1, ante: 1, bajo: 1, contra: 1, segun: 1, según: 1, durante: 1, como: 1, excepto: 1, salvo: 1, que: 1 };
  var CLITIC = { me: 1, te: 1, se: 1, nos: 1, os: 1, lo: 1, la: 1, le: 1, les: 1, los: 1, las: 1 };
  var ADVSKIP = { no: 1, nunca: 1, ya: 1, siempre: 1, también: 1, tambien: 1, tampoco: 1, casi: 1, jamás: 1, todavía: 1, aún: 1 };
  var CONJ = { y: 1, e: 1, o: 1, u: 1, ni: 1 };
  /* capital place names that carry an accent or tilde */
  var PLACES = {};
  ('Medellín Bogotá Perú Panamá México Japón Haití Berlín París Moscú Túnez Canadá Cúcuta Popayán Mompós Chocó Quindío Boyacá Atlántico Bolívar Nariño Córdoba Támesis Ibagué Apartadó Caquetá Cádiz Málaga Almería Jaén León España Cataluña Bélgica Hungría Turquía Moldavia Panamá Sudán Yemen Tolú Ecuador').split(' ').forEach(function (n) { var k = n.toLowerCase().normalize('NFD').replace(/[̀-̂̄-ͯ]/g, '').normalize('NFC').replace(/ñ/g, 'n'); if (k !== n.toLowerCase()) PLACES[k] = n; });
  /* English words that are surely not Spanish ("he", "has", "me", "a", "do" are Spanish too, so left out) */
  var ENG = setOf('the is are was were she they you we it and of to with have my your his her this that nice good very what where when who how with from but not just like really'.split(' '));

  var PROFESSIONS = ('profesor profesora profesores profesoras médico médica médicos médicas doctor doctora ingeniero ingeniera abogado abogada estudiante estudiantes maestro maestra enfermero enfermera cocinero cocinera ' +
    'mesero mesera secretario secretaria arquitecto arquitecta dentista cantante periodista escritor escritora actor actriz policía vendedor vendedora programador programadora mecánico mecánica panadero panadera ' +
    'camarero camarera piloto cajero cajera conductor conductora carpintero carpintera electricista veterinario veterinaria').split(' ');
  var NATIONALITIES = 'colombiano colombiana mexicano mexicana argentino argentina español española inglés inglesa francés francesa alemán alemana italiano italiana chino china japonés japonesa estadounidense canadiense peruano peruana chileno chilena brasileño brasileña'.split(' ');
  var NEEDS = 'hambre sed sueño miedo razón prisa'.split(' ');
  var FIRSTSECOND = { soy: 1, estoy: 1, eres: 1, estás: 1, somos: 1, estamos: 1 };

  var TRIG_QUE_FIRST = { quiero: 1, quieres: 1, quiere: 1, queremos: 1, quieren: 1, quería: 1, espero: 1, esperas: 1, esperamos: 1, esperan: 1, dudo: 1, prefiero: 1, prefieres: 1, prefiere: 1, necesito: 1, necesitas: 1, necesita: 1, pido: 1, pides: 1 };
  var IMPERS_ADJ = { importante: 1, necesario: 1, mejor: 1, posible: 1, probable: 1, bueno: 1, útil: 1, imposible: 1, normal: 1, increíble: 1, esencial: 1, fundamental: 1 };
  var NOCREO = { creo: 1, pienso: 1, cree: 1, crees: 1, creemos: 1, creen: 1, piensas: 1, piensa: 1, piensan: 1 };

  /* it is + adjective + que: only adjectives that always take the subjunctive there (not claro, cierto, verdad, seguro, obvio, evidente) */
  var IMPERS_MORE = setOf('malo triste raro extraño lógico natural justo injusto difícil conveniente preferible terrible horrible lamentable urgente improbable peligroso maravilloso genial aconsejable recomendable'.split(' '));
  var HABER_SURE = setOf('he has hemos han habías habíamos habían habré habrás habremos habrán habrías habríamos hayas hayamos hayan hubieras hubiéramos hubieran'.split(' '));
  var HABER_ALSO = setOf('ha había habrá habría haya hubiera'.split(' '));        // these also mean there is, there was
  /* regular participles of verbs whose participle is irregular, and the endings their compounds share; none is a Spanish word (decido is, so only after haber) */
  var BAD_PART = /^(?:(?:des|co|in|entre|inter)?rompido|(?:de|in|su|trans|pre|pros)?s?escribido|(?:des|re|satis)?(?:hacido|facido)|(?:com|des|dis|ex|im|o|pro|re|su|tras|contra)?ponido|(?:pre|entre)?veído|(?:de|re|en)?volvido|(?:re|entre)?abrido|(?:des|en|re)?cubrido|(?:contra|pre|ben|mal)?dicido|m[ou]rido|resolvido|disolvido|hicido)$/;

  var GUSTAR_SING = /^(gusta|gustaba|gustó|gustará|gustaría|encanta|encantaba|encantó|interesa|interesaba|interesó|molesta|molestaba|fascina|fascinaba|preocupa|preocupaba|importa|importaba)$/;
  var GUSTAR_PLUR = /^(gustan|gustaban|gustaron|gustarán|gustarían|encantan|encantaban|encantaron|interesan|interesaban|interesaron|molestan|molestaban|fascinan|fascinaban|preocupan|preocupaban|importan|importaban)$/;
  var DET_PLUR = { los: 1, las: 1, unos: 1, unas: 1, mis: 1, tus: 1, sus: 1, nuestros: 1, nuestras: 1 };
  var DET_SING = { el: 1, la: 1, un: 1, una: 1, mi: 1, tu: 1, su: 1, nuestro: 1, nuestra: 1 };
  var DETS = { el: ['m', 's'], la: ['f', 's'], los: ['m', 'p'], las: ['f', 'p'], un: ['m', 's'], una: ['f', 's'], unos: ['m', 'p'], unas: ['f', 'p'] };
  var ART_AMBIG_PRON = { la: 1, los: 1, las: 1 };

  function deacc(s) { return String(s).normalize('NFD').replace(/[̀-̂̄-ͯ]/g, '').normalize('NFC'); }   // keeps the tilde on n (U+0303)
  function fold(s) { return deacc(String(s)).replace(/ñ/g, 'n').replace(/ü/g, 'u'); }
  function lc(s) { return String(s).toLowerCase(); }
  function setOf(list) { var o = Object.create(null); list.forEach(function (w) { o[w] = 1; }); return o; }
  function addFold(w) { var k = fold(w); (FOLD[k] = FOLD[k] || {})[w] = 1; }
  function addWord(w) { w = lc(w); if (!w || !/^[\p{L}]+$/u.test(w)) return; if (!WORDS[w]) { WORDS[w] = 1; addFold(w); } }
  function addForm(w, t, p, inf) { if (!/^[\p{L}]+$/u.test(w)) return; (FORMS[w] = FORMS[w] || []).push([t, p, inf]); addFold(w); }

  var SMALLSET = setOf(SMALL);
  var P_SKIPN = setOf('medio mitad'.split(' '));
  var P_TIME = setOf('año años día días mes meses hora horas semana semanas vez veces rato ratos minuto minutos segundo segundos momento momentos siglo siglos década décadas noche noches tarde tardes mañana mañanas'.split(' '));
  var P_ADVADJ = setOf('rápido lento alto bajo fuerte claro directo duro barato caro tranquilo seguro derecho justo temprano cerca mismo'.split(' '));
  var P_NOUN_DUAL = setOf(DUAL), P_NOEL = setOf(NO_EL_FEM), P_COLL = setOf(COLLECTIVE), P_PERSON = setOf(PERSON_FREE);
  var P_PROF = setOf(PROFESSIONS), P_NAT = setOf(NATIONALITIES), P_NEEDS = setOf(NEEDS);

  function pluralOf(s) {
    if (/[áéíóú]n$/.test(s) || /[áéíóú]s$/.test(s)) return null;
    if (/z$/.test(s)) return s.slice(0, -1) + 'ces';
    if (/[aeiouáéíóú]$/.test(s)) return s + 's';
    if (/(s|x)$/.test(s)) return null;
    if (/[ií]$/.test(s)) return s + 'es';
    return s + 'es';
  }
  function pluralAccent(s) {      // canción -> canciones, francés -> franceses
    var m = /^(.*?)([áéíóú])([ns])$/.exec(s); if (!m) return null;
    var plain = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }[m[2]];
    return m[1] + plain + m[3] + 'es';
  }
  function plurals(s) { var out = []; if (s === 'carácter') return ['caracteres']; if (s === 'régimen') return ['regímenes']; var a = pluralAccent(s); if (a) out.push(a); else { var p = pluralOf(s); if (p) out.push(p); } return out; }

  function build() {
    if (built) return; built = true;
    SMALL.forEach(addWord); SMALL_ACC.forEach(addWord);
    SMALL.concat(SMALL_ACC).forEach(function (w) { NONVERB[lc(w)] = 1; });
    /* verb forms */
    (window.VERBS || []).forEach(function (v) {
      var inf = v.inf; addWord(inf);
      var p, g;
      try { p = E.participle(v); } catch (e) { p = null; }
      try { g = E.gerund(v); } catch (e) { g = null; }
      if (g) addForm(g, 'gerundio', '', inf);
      if (p && !/\s/.test(p)) { addForm(p, 'participio', 'ms', inf); if (/o$/.test(p)) { var b = p.slice(0, -1); addForm(b + 'a', 'participio', 'fs', inf); addForm(b + 'os', 'participio', 'mp', inf); addForm(b + 'as', 'participio', 'fp', inf); } }
      E.TENSES.forEach(function (t) {
        if (t.group === 'compound') return;
        var forms, persons;
        try { forms = E.conjugate(v, t.key); persons = E.personsFor(t.key); } catch (e) { return; }
        (forms || []).forEach(function (f, i) {
          if (!f) return;
          var parts = String(f).split(/[\s/]+/);
          parts.forEach(function (part) {
            if (!part || !/^[\p{L}]+$/u.test(part)) return;
            addForm(part, t.key, persons[i], inf);
            if (t.key === 'impsubj') { var se = part.replace(/ra$/, 'se').replace(/ras$/, 'ses').replace(/ran$/, 'sen').replace(/ramos$/, 'semos').replace(/rais$/, 'seis'); if (se !== part) addForm(se, 'impsubj', persons[i], inf); }
          });
        });
      });
    });
    (window.VOCAB_ADJECTIVES || []).forEach(function (s) { var m = /^(?:el|la)\s+(\p{L}+)$/u.exec(lc(s)); if (m) { addAdj(m[1]); ADJNOUN[m[1]] = 1; } });
    String(window.DESK_ES_WORDS || '').split(' ').forEach(function (e) { var k = e.lastIndexOf(':'); if (k > 0) FREQ[e.slice(0, k)] = +e.slice(k + 1) || 1; });
    /* nouns */
    (window.VOCAB || []).forEach(function (v) {
      var es = String(v.es || '').trim(); if (!es) return;
      es.split(/[\s/,()]+/).forEach(function (w) { addWord(w); });
      var m = /^(el|la|los|las)\s+(\p{L}+)$/u.exec(lc(es));
      if (m) {
        var w = m[2], g = (m[1] === 'el' || m[1] === 'los') ? 'm' : 'f', n = (m[1] === 'los' || m[1] === 'las') ? 'p' : 's';
        if (n === 's' && P_NOEL[w]) g = 'f';
        var person = false;
        putNoun(w, g, n, person);
        if (n === 's') plurals(w).forEach(function (pl) { addWord(pl); putNoun(pl, g, 'p', person); });
        if (person && n === 's' && /o$/.test(w) && g === 'm') { var fem = w.slice(0, -1) + 'a'; addWord(fem); putNoun(fem, 'f', 's', true); plurals(fem).forEach(function (pl) { addWord(pl); putNoun(pl, 'f', 'p', true); }); }
        return;
      }
      if ((v.cat === 'adjectives' || v.cat === 'colors') && /^\p{L}+$/u.test(es)) addAdj(lc(es));
      else if (/^(el|la)\s+\p{L}+$/u.test(lc(es))) { /* handled above */ }
    });
    (window.VOCAB_ADJECTIVES || []).forEach(function (s) { var m = /^(?:el|la)\s+(\p{L}+)$/u.exec(lc(s)); if (m) addAdj(m[1]); });
    /* widen the trusted word list */
    function soft(w) { w = lc(w); if (!w || !/^[\p{L}]+$/u.test(w)) return; var o = FOLD[fold(w)]; if (o) { for (var k in o) if (k !== w) return; } addWord(w); }
    function eat(list) { (list || []).forEach(function (e) { String((e && (e.es || e)) || '').split(/[\s/,()¿?¡!.]+/).forEach(soft); }); }
    if (window.WORD_RANK) { eat(window.WORD_RANK.words); eat(window.WORD_RANK.verbs); eat(window.WORD_RANK.phrases); }
    eat(window.IDIOMS); eat(window.CONNECTORS && (Array.isArray(window.CONNECTORS) ? window.CONNECTORS : null));
    /* adjectives widen the word list with all forms */
    Object.keys(ADJ).forEach(function (k) { addWord(k); });
    Object.keys(NOUN).forEach(function (k) { addWord(k); });
  }
  var PERSON_CATS = { people: 1, professions: 1, career: 1, relationships: 1, relaciones: 1 };
  function putNoun(w, g, n, person) {
    if (SMALLSET[w] || ADJNOUN[w]) return;
    var o = NOUN[w];
    if (o) { if (o.g !== g) o.g = null; if (o.n !== n) o.n = null; if (person) o.person = true; return; }
    var sing = w.replace(/(ces)$/, 'z').replace(/(es)$/, '').replace(/s$/, '');
    var amb = P_NOUN_DUAL[w] || P_NOUN_DUAL[sing] || P_NOUN_DUAL[w.replace(/s$/, '')] || PERSON_END.test(w) || P_PERSON[w] || P_PERSON[sing] || (g === 'm' && /(ción|sión|xión|dad|tad|tud|umbre)(es)?$/.test(w));
    NOUN[w] = { g: amb ? null : g, n: INVAR_NOUN.test(w) ? null : n, person: !!(person || PERSON_ISH.test(w)) };
  }
  function putAdj(w, g, n) { var o = ADJ[w]; if (o) { if (o.g !== g) o.g = null; if (o.n !== n) o.n = null; } else ADJ[w] = { g: g, n: n }; }
  function addAdj(w) {
    var b;
    if (/o$/.test(w)) { b = w.slice(0, -1); putAdj(w, 'm', 's'); putAdj(b + 'a', 'f', 's'); putAdj(b + 'os', 'm', 'p'); putAdj(b + 'as', 'f', 'p'); }
    else if (/dor$/.test(w)) { putAdj(w, 'm', 's'); putAdj(w + 'a', 'f', 's'); putAdj(w + 'es', 'm', 'p'); putAdj(w + 'as', 'f', 'p'); }
    else if (/[áéó]n$|és$/.test(w)) { b = w.replace(/á(n)$/, 'a$1').replace(/é(n)$/, 'e$1').replace(/ó(n)$/, 'o$1').replace(/és$/, 'es'); putAdj(w, 'm', 's'); putAdj(b + 'a', 'f', 's'); putAdj(b + 'es', 'm', 'p'); putAdj(b + 'as', 'f', 'p'); }
    else { putAdj(w, null, 's'); plurals(w).forEach(function (p) { putAdj(p, null, 'p'); }); }
  }

  /* ---------- word knowledge ---------- */
  var isVerbMemo = {};
  /* amigos, luces: a plural whose singular is a noun the app has */
  function pluralNoun(w) { if (!NOUN[w] || !/s$/.test(w)) return false; if (NOUN[w].n === 'p') return true; return [w.slice(0, -1), w.slice(0, -2), w.slice(0, -3) + 'z'].some(function (b, i) { return (i === 0 ? /[aeiou]$/.test(b) : i === 1 ? /es$/.test(w) : /ces$/.test(w)) && NOUN[b] && NOUN[b].n === 's'; }); }
  function isInf(w) { return !!WORDS[w] && !!(E.verbByInf && E.verbByInf(w)); }
  function formsOf(w) { return FORMS[w] || null; }
  function stripClitics(w) {
    var m = /^(.+?)((?:me|te|se|nos|os|lo|la|le|les|los|las){1,2})$/.exec(w);
    if (!m) return null;
    return m[1];
  }
  function known(w) {
    if (WORDS[w] || FORMS[w]) return true;
    var b = stripClitics(w);
    if (b) {
      var bases = [b, deacc(b)];
      var more = [];
      bases.forEach(function (x) { more.push(x, x + 'r', x.replace(/(a|e|i)$/, function (c) { return c; })); });
      // infinitive + clitics (dármelo, comprarlo), gerund (comiéndolo), imperative (dámelo)
      var cand = [b, b + 'r'];
      if (/[áéíó]r$/.test(b + 'r')) cand.push((b + 'r'));
      for (var i = 0; i < cand.length; i++) {
        var c = cand[i], k = fold(c), exact = FOLD[k];
        if (WORDS[c] || FORMS[c]) return true;
        if (/[áéíóú]/.test(c) && exact) { if (Object.keys(exact).some(function (x) { return FORMS[x] || WORDS[x]; })) return true; }
      }
    }
    if (inflected(w)) return true;
    if (/mente$/.test(w) && w.length > 7) { var s = w.slice(0, -5); if (WORDS[s] || ADJ[s] || ADJ[s.replace(/a$/, 'o')] || FORMS[s]) return true; var ss = fold(s); if (FOLD[ss] || FOLD[ss.replace(/a$/, 'o')]) return true; }
    if (/(ito|ita|itos|itas|illo|illa|illos|illas|ísimo|ísima|ísimos|ísimas)$/.test(w) && w.length > 6) return true;
    if (/(mos|n|s)$/.test(w) === false && /^re|^des|^in|^im|^anti|^sobre|^super/.test(w)) { var r = w.replace(/^(re|des|in|im|anti|sobre|super)/, ''); if (r.length > 3 && (WORDS[r] || FORMS[r])) return true; }
    return false;
  }
  /* plural, feminine and person forms of words the app has: "mañanas", "española", "diseñadora" */
  /* endings that only verb forms have: a verb the app does not list is still a verb */
  var VERBISH = /(aba|aban|abas|aron|ieron|aste|iste|ando|iendo|yendo|ábamos|abais|arán|erán|irán|aría|ería|iría|arían|erían|irían|arás|erás|irás|aremos|eremos|iremos|aré|eré|iré|erá|irá|ará|ados|adas|idos|idas|iera|ieras|ieran|ían|ías|íamos)$/;
  function inflected(w) {
    var L = w.length, c = [];
    if (L < 4) return false;
    if (/s$/.test(w)) { c.push(w.slice(0, -1)); if (/es$/.test(w)) c.push(w.slice(0, -2)); if (/ces$/.test(w)) c.push(w.slice(0, -3) + 'z'); }
    if (/(a|as)$/.test(w)) c.push(w.replace(/as?$/, 'o'), w.replace(/as?$/, ''), w.replace(/as?$/, 'e'));
    if (/(os)$/.test(w)) c.push(w.slice(0, -2) + 'o');
    if (/(ora|oras)$/.test(w)) c.push(w.replace(/oras?$/, 'or'));
    if (/(esa|esas)$/.test(w)) c.push(w.replace(/esas?$/, 'és'));
    if (/ones$/.test(w)) c.push(w.slice(0, -4) + 'ón');
    for (var i = 0; i < c.length; i++) if (WORDS[c[i]] || FORMS[c[i]]) return true;
    if (VERBISH.test(w) && L > 5) return true;
    return false;
  }
  function participial(w) { var r = FORMS[w]; return !!r && r.some(function (x) { return x[0] === 'participio' || x[0] === 'gerundio'; }); }
  function verbReadings(w) { return FORMS[w] || []; }
  function isIndOnly(w) {
    var r = verbReadings(w), ind = false;
    for (var i = 0; i < r.length; i++) { if (SUBJ[r[i][0]]) return false; if (IND[r[i][0]]) ind = true; }
    return ind;
  }

  /* ---------- tokens ---------- */
  function tokenize(text) {
    var re = /[\p{L}]+/gu, m, out = [], prevEnd = 0;
    while ((m = re.exec(text))) {
      var w = m[0], s = m.index, e = s + w.length;
      var before = text.slice(0, s).replace(/[ \t"“”'«»(¿¡—–\-]+$/u, '');
      var last = before.slice(-1);
      var start = !before || /[.!?…\n:]/.test(last);
      // abbreviations: "Sr." "Dra." do not end a sentence
      if (last === '.' && /(?:^|\s)(sr|sra|srta|dr|dra|ud|uds|vd|etc|av|pág|núm)$/i.test(before.slice(0, -1))) start = false;
      var cap = w[0] !== lc(w[0]);
      var allcap = w.length > 1 && w === w.toUpperCase();
      var gap = text.slice(prevEnd, s);
      out.push({ w: w, lw: lc(w), s: s, e: e, cap: cap, allcap: allcap, start: start, adj: out.length ? /^[ \t]+$/.test(gap) : false, i: out.length });
      prevEnd = e;
    }
    return out;
  }
  function isName(t) { return (t.cap && !t.start) || t.allcap; }

  /* ---------- the checks ---------- */
  function proof(text) {
    build();
    text = String(text || '');
    var out = [], T = tokenize(text), i;
    function add(s, e, msg) { out.push({ start: s, end: e, msg: msg }); }
    function tk(i) { return T[i]; }

    /* 1. missing opening marks */
    (function () {
      var re = /[?!]/g, m;
      while ((m = re.exec(text))) {
        var open = m[0] === '?' ? '¿' : '¡', pos = m.index, j = pos - 1, bad = true;
        if (text[pos - 1] === '?' || text[pos - 1] === '!') continue;
        for (; j >= 0; j--) {
          var c = text[j];
          if (c === open || c === '¿' || c === '¡') { bad = false; break; }
          if (c === '\n' || c === '?' || c === '!') break;
          if (c === '.') {
            var ell = text[j - 1] === '.' || text[j + 1] === '.';
            var abbr = /(?:^|[\s(¿¡])(?:sr|sra|srta|dr|dra|ud|uds|vd|etc|av|pág|núm|p|q)$/i.test(text.slice(0, j));
            var digit = /\d/.test(text[j - 1] || '') && /\d/.test(text[j + 1] || '');
            if (!ell && !abbr && !digit) break;
          }
        }
        if (!bad) continue;
        var first = null;
        for (var k = 0; k < T.length; k++) if (T[k].s > j && T[k].s < pos) { first = T[k]; break; }
        if (!first) continue;
        add(first.s, first.e, m[0] === '?' ? 'A Spanish question starts with ¿. Does this one? Look again.' : 'A Spanish exclamation starts with ¡. Does this one? Look again.');
      }
    })();

    /* 0. English inside Spanish: a run of two or more English words is one flag */
    var inEng = {};
    (function () {
      var a = 0;
      while (a < T.length) {
        if (!(ENG[T[a].lw] && !WORDS[T[a].lw] && !FORMS[T[a].lw])) { a++; continue; }
        var b = a; while (T[b + 1] && T[b + 1].adj && ENG[T[b + 1].lw] && !WORDS[T[b + 1].lw] && !FORMS[T[b + 1].lw]) b++;
        if (b > a) {
          var e0 = b; while (T[e0 + 1] && T[e0 + 1].adj && !T[e0 + 1].cap && /^[a-z]+$/.test(T[e0 + 1].lw) && !known(T[e0 + 1].lw) && !ENG[T[e0 + 1].lw]) e0++;
          add(T[a].s, T[e0].e, 'This looks like English. Is it meant to be in Spanish? Look again.');
          for (var q = a; q <= e0; q++) inEng[q] = 1;
        }
        a = b + 1;
      }
    })();

    for (i = 0; i < T.length; i++) {
      var t = T[i], n1 = T[i + 1], n2 = T[i + 2], p1 = T[i - 1];
      if (inEng[i]) continue;
      /* capital place names written without their accent */
      if (t.cap && !t.allcap && PLACES[fold(t.lw)] && PLACES[fold(t.lw)].toLowerCase() !== t.lw) { add(t.s, t.e, 'Does the name "' + t.w + '" need an accent or a tilde? Look again.'); continue; }
      if (isName(t)) continue;
      var w = t.lw;
      var nextAdj = n1 && n1.adj && !isName(n1);

      /* 2. double article / contractions / muy mucho */
      if (nextAdj && /^(el|la|los|las|un|una|unos|unas)$/.test(w) && n1.lw === w) add(t.s, n1.e, 'Two articles in a row. Did you mean just one? Look again.');
      else if (nextAdj && (w === 'de' || w === 'a') && n1.w === 'el' && !(n2 && n2.cap && n2.adj)) add(t.s, n1.e, 'Here "' + w + ' el" joins into "' + (w === 'de' ? 'del' : 'al') + '". Look again.');
      else if (nextAdj && w === 'muy' && /^(mucho|mucha|muchos|muchas)$/.test(n1.lw)) add(t.s, n1.e, 'Do you need both "muy" and "mucho"? One is enough. Look again.');
      else if (nextAdj && w === 'más' && /^(mejor|peor)$/.test(n1.lw)) add(t.s, n1.e, '"' + n1.lw + '" already means "more good" or "more bad". Do you need "más"?');

      /* 3. article with noun: gender and number */
      if (DETS[w] && nextAdj) {
        var nn = NOUN[n1.lw], d = DETS[w];
        /* los fotografía: los may be a pronoun before a verb in -ía that happens to be a noun */
        if (nn && !(/^(lo|la|los|las)$/.test(w) && /ía$/.test(n1.lw) && d[1] !== nn.n) && !ADJ[n1.lw] && !(ART_AMBIG_PRON[w] && FORMS[n1.lw])) {
          var stressed = P_NOEL[n1.lw] && nn.n === 's';
          var wrongG = !stressed && !nn.person && nn.g && d[0] !== nn.g;
          var wrongN = nn.n && d[1] !== nn.n;
          if (wrongG && wrongN) add(t.s, n1.e, '"' + t.w + ' ' + n1.w + '" does not match in gender and number. Which article does "' + n1.w + '" take? Look again.');
          else if (wrongG) add(t.s, n1.e, 'Does "' + t.w + '" match the gender of "' + n1.w + '"? Look again.');
          else if (wrongN) add(t.s, n1.e, 'Does "' + t.w + '" match the number of "' + n1.w + '" (one or many)? Look again.');
        }
      }

      /* 3b. article with a noun missing its accent: "una cafe" (café is masculine) */
      if (DETS[w] && nextAdj && !NOUN[n1.lw] && !known(n1.lw) && !ADJ[n1.lw]) {
        var ac = accentCandidates(n1.lw);
        if (ac.length === 1 && NOUN[ac[0]] && NOUN[ac[0]].g && NOUN[ac[0]].n && (DETS[w][0] !== NOUN[ac[0]].g || DETS[w][1] !== NOUN[ac[0]].n)) {
          var gname = NOUN[ac[0]].g === 'm' ? 'masculine' : 'feminine';
          add(t.s, n1.e, '"' + ac[0] + '" needs its accent, and it is ' + (NOUN[ac[0]].n === 'p' ? 'plural' : gname) + '. Does "' + t.w + '" match it? Look again.');
        }
      }

      /* 4. noun + adjective agreement */
      if (nextAdj && NOUN[w] && ADJ[n1.lw] && !NOUN[n1.lw] && !FORMS[n1.lw] && !P_TIME[w] && !P_SKIPN[w] && !P_ADVADJ[n1.lw] && !participial(w)) {
        var nn2 = NOUN[w], aa = ADJ[n1.lw], bad = null;
        // not when the noun hangs off a preposition (the adjective may belong to an earlier noun) or is part of a list
        var prepNear = false, conj = false;
        for (var b = Math.max(0, i - 3); b < i; b++) if (T[b].lw === 'de' || T[b].lw === 'del') prepNear = true;
        for (var b2 = Math.max(0, i - 6); b2 < i; b2++) { if (CONJ[T[b2].lw]) conj = true; var gapTxt = text.slice(T[b2].e, T[b2 + 1] ? T[b2 + 1].s : T[b2].e); if (/,/.test(gapTxt)) conj = true; }
        if (!prepNear && !P_COLL[w]) {
          if (nn2.g && aa.g && nn2.g !== aa.g) bad = 'gender';
          else if (nn2.n && aa.n && nn2.n !== aa.n && !(conj && nn2.n === 's')) bad = 'number';
        }
        // the noun must be the head of its phrase, not a predicate after "es" etc.
        if (bad) add(t.s, n1.e, 'Does "' + n1.w + '" match the ' + bad + ' of "' + t.w + '"? Look again.');
      }

      /* 5. subject pronoun + verb person */
      var pg = pronounGroup(w, t.w);
      if (pg) {
        var pv = prevOk(T, i), j = i + 1, skipped = 0, verb = null;
        if (pv) {
          while (T[j] && T[j].adj && skipped <= 2) {
            var lw = T[j].lw;
            if (ADVSKIP[lw] || CLITIC[lw]) { j++; skipped++; continue; }
            verb = T[j]; break;
          }
          if (verb && !isName(verb) && FORMS[verb.lw] && !NONVERB[verb.lw] && !NOUN[verb.lw] && !ADJ[verb.lw]) {
            var rd = FORMS[verb.lw], finite = rd.filter(function (r) { return r[0] !== 'gerundio' && r[0] !== 'participio'; });
            if (finite.length && rd.length === finite.length) {
              var ok = finite.some(function (r) { return pg[r[1]]; });
              if (!ok) add(t.s, verb.e, 'Does the verb "' + verb.w + '" go with "' + t.w + '"? Look again.');
            }
          }
        }
      }

      /* 5b. "tu me pidió": tu before an object pronoun and a verb is tú, the subject */
      if (w === 'tu' && n1 && n1.adj && /^(me|te|nos|se|le|lo|les)$/.test(n1.lw) && n2 && n2.adj && FORMS[n2.lw] && !NOUN[n2.lw] && !ADJ[n2.lw] && !NONVERB[n2.lw] && prevOk(T, i)) {
        var fin = FORMS[n2.lw].filter(function (r) { return r[0] !== 'gerundio' && r[0] !== 'participio'; });
        if (fin.length && fin.length === FORMS[n2.lw].length) {
          if (fin.some(function (r) { return r[1] === 'tú'; })) add(t.s, t.e, 'Does "tu" need an accent here? Before "' + n1.w + ' ' + n2.w + '" it means "you" (tú). Look again.');
          else add(t.s, n2.e, 'If "tu" means "you" (tú), does the verb "' + n2.w + '" go with it? Look again.');
        }
      }

      /* 6. ser / estar */
      if (FORMS[w] && nextAdj && !isName(n1)) {
        var isEstar = FORMS[w].every(function (r) { return r[2] === 'estar'; });
        var isSer = FORMS[w].every(function (r) { return r[2] === 'ser'; });
        if (isEstar && (P_PROF[n1.lw] || P_NAT[n1.lw]) && !(n2 && n2.cap && n2.adj)) {
          add(t.s, n1.e, 'Is "estar" the right verb for a job or nationality? Look again.');
        } else if ((isEstar || isSer) && FIRSTSECOND[w] && P_NEEDS[n1.lw] && !(n2 && n2.adj && /^(de|por)$/.test(n2.lw))) {
          add(t.s, n1.e, 'Spanish uses "tener" for this, as in "tengo ' + n1.w + '". Is "' + t.w + '" right? Look again.');
        } else if (isSer && n1.lw === 'de' && n2 && n2.adj && n2.lw === 'acuerdo' && /^(soy|eres|somos|es|son)$/.test(w)) {
          add(t.s, n2.e, 'Do you say "estoy de acuerdo" with "estar"? Look again.');
        }
      }

      /* 7. subjunctive triggers */
      (function () {
        var vi = -1, q = text.slice(t.s);
        if (w === 'dudo' && p1 && p1.lw === 'no') return;   // no dudo que tienes razón
        if (TRIG_QUE_FIRST[w] && n1 && n1.adj && n1.lw === 'que' && !(p1 && DETS[p1.lw] || p1 && /^(mi|tu|su|esa|esta)$/.test(p1.lw))) vi = i + 2;
        else if (/^(?:es|era|fue|sería|será|parece|pareció)$/.test(w) && n1 && n1.adj && !(p1 && p1.lw === 'lo' && w !== 'parece')) {
          var k7 = /^(?:muy|bastante|súper)$/.test(n1.lw) ? i + 2 : i + 1, a7 = T[k7], q7 = T[k7 + 1];
          if (a7 && a7.adj && (IMPERS_ADJ[a7.lw] || IMPERS_MORE[a7.lw]) && q7 && q7.adj && q7.lw === 'que') vi = k7 + 2;
          else if (n1.lw === 'una' && n2 && n2.adj && /^(?:lástima|pena|suerte)$/.test(n2.lw) && T[i + 3] && T[i + 3].adj && T[i + 3].lw === 'que') vi = i + 4;
        }
        else if (w === 'ojalá') { vi = (n1 && n1.adj && n1.lw === 'que') ? i + 2 : i + 1; }
        else if (w === 'para' && n1 && n1.adj && n1.lw === 'que') { vi = i + 2; if (sentenceHas(text, t.s, /[¿?]/)) vi = -1; }
        else if (w === 'no' && n1 && n1.adj && NOCREO[n1.lw] && n2 && n2.adj && n2.lw === 'que') vi = sentenceHas(text, t.s, /[¿?]/) ? -1 : i + 3;
        else if ((w === 'antes' || w === 'sin') && ((n1 && n1.adj && n1.lw === 'que' && w === 'sin') || (w === 'antes' && n1 && n1.lw === 'de' && n2 && n2.lw === 'que'))) { vi = w === 'sin' ? i + 2 : i + 3; }
        if (vi < 0) return;
        // optional subject pronoun / negation / clitics before the verb
        var j = vi, skipped = 0;
        while (T[j] && T[j - 1] && T[j].adj && skipped < 3 && (CLITIC[T[j].lw] || ADVSKIP[T[j].lw] || pronounGroup(T[j].lw, T[j].w))) { j++; skipped++; }
        var v = T[j]; if (!v || !v.adj || isName(v)) return;
        if (!FORMS[v.lw] || NONVERB[v.lw] || NOUN[v.lw] || ADJ[v.lw]) return;
        if (!isIndOnly(v.lw)) return;
        var rd = FORMS[v.lw];
        if (rd.some(function (r) { return r[0] === 'participio' || r[0] === 'gerundio'; })) return;
        add(v.s, v.e, 'After "' + triggerText(T, i, vi) + '" Spanish usually wants the subjunctive. Is "' + v.w + '" the right form? Look again.');
      })();

      /* 7b. haber with a word that is not a participle: había limpié, he comer, han comiendo */
      if ((HABER_SURE[w] || HABER_ALSO[w]) && nextAdj && !NONVERB[n1.lw] && !NOUN[n1.lw] && !ADJ[n1.lw] && FORMS[n1.lw] && !WORDS[fold(n1.lw)]) {
        var r7 = FORMS[n1.lw], part7 = r7.some(function (r) { return r[0] === 'participio'; }), accented = /[éíó]$/.test(n1.lw);
        if (!part7 && (HABER_SURE[w] || accented) && !(w === 'haya' && p1 && DETS[p1.lw])) add(t.s, n1.e, 'After "' + t.w + '" comes the -ado or -ido form of the verb. Is "' + n1.w + '" that form? Look again.');
      } else if (/^(?:he|has|ha|hemos|han|había|habías|habíamos|habían)$/.test(w) && nextAdj && !NOUN[n1.lw] && !ADJ[n1.lw] && !NONVERB[n1.lw] && /(?:ar|er|ir)$/.test(n1.lw) && !FORMS[n1.lw] && isInf(n1.lw)) add(t.s, n1.e, 'After "' + t.w + '" comes the -ado or -ido form of the verb, not the infinitive. Look again.');
      /* 7c. a regular participle where the verb has an irregular one: rompido, escribido */
      if (BAD_PART.test(w) && !FORMS[w]) add(t.s, t.e, 'The -ido form of this verb is irregular. Is "' + t.w + '" right? Look again.');
      else if (w === 'decido' && p1 && t.adj && (HABER_SURE[p1.lw] || HABER_ALSO[p1.lw])) add(p1.s, t.e, 'The participle of "decir" is irregular. Is "' + t.w + '" right? Look again.');
      /* 7d. mi amigos, mis amigo */
      if (/^(?:mi|tu|su)$/.test(w) && nextAdj && pluralNoun(n1.lw) && (w !== 'tu' || !FORMS[n1.lw]) && !(w === 'mi' && p1 && t.adj && PREP[p1.lw])) add(t.s, n1.e, 'Does "' + t.w + '" match "' + n1.w + '" (one or many)? Look again.');
      else if (/^(?:mis|tus|sus)$/.test(w) && nextAdj && NOUN[n1.lw] && NOUN[n1.lw].n === 's' && !ADJ[n1.lw] && !FORMS[n1.lw] && !(n2 && n2.adj && CONJ[n2.lw])) add(t.s, n1.e, 'Does "' + t.w + '" match "' + n1.w + '" (one or many)? Look again.');
      /* 7e. tu puedes */
      if (w === 'tu' && nextAdj && FORMS[n1.lw] && !NOUN[n1.lw] && !ADJ[n1.lw] && !NONVERB[n1.lw] && !WORDS[n1.lw] && prevOk(T, i) && FORMS[n1.lw].every(function (r) { return r[0] !== 'gerundio' && r[0] !== 'participio'; }) && FORMS[n1.lw].some(function (r) { return r[1] === 'tú'; })) add(t.s, t.e, 'Does "tu" need an accent here? Before "' + n1.w + '" it means "you" (tú). Look again.');
      /* 7f. ayer, anoche, la semana pasada with a verb that can only be present, right after it */
      (function () {
        var j = -1;
        if (w === 'ayer' || w === 'anoche' || w === 'anteayer') j = i + 1;
        else if (/^(?:semana|noche|año|mes|lunes|martes|miércoles|jueves|viernes|sábado|domingo|verano)$/.test(w) && n1 && n1.adj && /^pasad[oa]$/.test(n1.lw) && p1 && t.adj && /^(?:la|el)$/.test(p1.lw)) j = i + 2;
        if (j < 0) return;
        var f = j === i + 2 ? i - 1 : i, b = T[f - 1]; if (b && T[f].adj && !/^(?:y|pero|porque)$/.test(b.lw)) return;   // opens its clause
        if (T[f].i > 0 && !T[f].adj && !/[.!?…\n,;:¿¡]/.test(text.slice(b.e, T[f].s))) return;
        var gap = T[j] ? text.slice(T[j - 1].e, T[j].s) : ''; if (!T[j] || !/^,?[ \t]+$/.test(gap)) return;
        var n = 0, subj = false;
        while (T[j] && n < 4) {
          var lw = T[j].lw;
          if (ADVSKIP[lw] && lw !== 'ya' || CLITIC[lw] && T[j + 1] && FORMS[T[j + 1].lw] && !NOUN[T[j + 1].lw] || !subj && pronounGroup(lw, T[j].w)) { if (pronounGroup(lw, T[j].w)) subj = true; j++; n++; continue; }
          if (!subj && T[j + 1] && T[j + 1].adj && /^(?:mi|mis|tu|su|sus|el|la|los|las|nuestro|nuestra)$/.test(lw) && NOUN[T[j + 1].lw]) { subj = true; j += 2; n++; continue; }
          break;
        }
        var v = T[j]; if (!v || !T[j - 1] || isName(v) || NOUN[v.lw] || ADJ[v.lw] || NONVERB[v.lw] || !FORMS[v.lw]) return;
        if (!v.adj && n) return;
        /* told in the present on purpose (ayer estoy en la fila y se me acerca...): another present after "y" */
        for (var h = v.i + 1; T[h] && !/[.!?\n]/.test(text.slice(T[h - 1].e, T[h].s)); h++) if (CONJ[T[h].lw]) { var z = T[h + 1]; while (z && (CLITIC[z.lw] || ADVSKIP[z.lw])) z = T[z.i + 1]; if (z && FORMS[z.lw] && FORMS[z.lw].some(function (r) { return r[0] === 'presente'; }) && !NOUN[z.lw]) return; }
        if (FORMS[v.lw].every(function (r) { return r[0] === 'presente' || r[0] === 'imperativo' && r[1] !== 'usted'; }) && FORMS[v.lw].some(function (r) { return r[0] === 'presente'; })) add(v.s, v.e, 'With "' + (T[f].i === i ? t.w : T[f].w + ' ' + t.w + ' ' + n1.w).toLowerCase() + '" the verb is in the past. Is "' + v.w + '" past? Look again.');
      })();

      /* 8. gustar agreement */
      if (nextAdj && (GUSTAR_SING.test(w) || GUSTAR_PLUR.test(w)) && p1 && t.adj && /^(me|te|le|nos|les)$/.test(p1.lw) && !isName(n1)) {
        if (GUSTAR_SING.test(w) && DET_PLUR[n1.lw]) add(t.s, n1.e, 'Does the verb agree with what is liked? "' + t.w + '" is singular and "' + n1.w + '" is plural. Look again.');
        else if (GUSTAR_PLUR.test(w) && (n1.lw === 'el' || n1.lw === 'la') && !coordinated(T, i + 1, text)) add(t.s, n1.e, 'Does the verb agree with what is liked? "' + t.w + '" is plural and "' + n1.w + '" is singular. Look again.');
      }

      /* 9. words: accent missing, near-miss spelling */
      if (!t.allcap) {
        if (!known(w)) {
          var cands = accentCandidates(w);
          if (cands.length === 1) add(t.s, t.e, 'Does "' + t.w + '" need an accent or a tilde? Look again.');
          else if (!cands.length && /[áéíóúü]/.test(w)) {
            var wa = Object.keys(FOLD[fold(w)] || {}).filter(function (x) { return x !== w && FORMS[x] && !WORDS[x] && (FREQ[x] || 0) - (FREQ[w] || 0) >= 11; });
            if (wa.length === 1) add(t.s, t.e, 'Is the accent on "' + t.w + '" in the right place? Look again.');
          }
          else if (!cands.length && w.length >= 5 && !t.cap && !FREQ[w]) {
            var sp = spellCandidates(w);
            if (sp.length === 1) add(t.s, t.e, 'Is "' + t.w + '" spelled right? Look again.');
          }
        }
      }
    }

    out.sort(function (a, b) { return a.start - b.start || b.end - a.end; });
    var res = [], lastEnd = -1;
    out.forEach(function (o) { if (o.start >= lastEnd) { res.push(o); lastEnd = o.end; } });
    return res;
  }

  function triggerText(T, i, vi) { var a = []; for (var k = i; k < vi && k < i + 4; k++) a.push(T[k].w); return a.join(' ').replace(/\s+$/, ''); }
  function sentenceHas(text, pos, re) {
    var a = pos, b = pos;
    while (a > 0 && !/[.!?\n]/.test(text[a - 1])) a--;
    while (b < text.length && !/[.!?\n]/.test(text[b])) b++;
    return re.test(text.slice(Math.max(0, a - 1), Math.min(text.length, b + 1)));
  }
  function coordinated(T, k, text) {
    // is there a "y" before the next punctuation mark after the article?
    for (var j = k; j < T.length && j < k + 8; j++) {
      if (j > k && /[.,;:!?\n]/.test(text.slice(T[j - 1].e, T[j].s))) return false;
      if (CONJ[T[j].lw]) return true;
    }
    return false;
  }
  var PRON = { yo: { yo: 1 }, 'tú': { 'tú': 1 }, 'él': { 'él/ella': 1, usted: 1 }, ella: { 'él/ella': 1, usted: 1 }, usted: { 'él/ella': 1, usted: 1 }, nosotros: { nosotros: 1 }, nosotras: { nosotros: 1 }, vosotros: { vosotros: 1 }, vosotras: { vosotros: 1 }, ellos: { ellos: 1, ustedes: 1 }, ellas: { ellos: 1, ustedes: 1 }, ustedes: { ellos: 1, ustedes: 1 } };
  function pronounGroup(lw, w) { return Object.prototype.hasOwnProperty.call(PRON, lw) ? PRON[lw] : null; }
  /* The pronoun must stand alone as a subject: not after a preposition, "y" or a comparison. */
  function prevOk(T, i) {
    var p = T[i - 1];
    if (!p || !T[i].adj) return true;
    var lw = p.lw;
    if (PREP[lw] && lw !== 'que') return false;
    if (CONJ[lw] || lw === 'entre' || lw === 'como') return false;
    return true;
  }
  function accentCandidates(w) {
    var set = FOLD[fold(w)]; if (!set) return [];
    var tq = FREQ[w] || 0;
    return Object.keys(set).filter(function (x) { return x !== w && (WORDS[x] || FORMS[x]) && onlyAdds(w, x) && (!tq || (FREQ[x] || 0) - tq >= 11); });
  }
  var BASE = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n' };
  function onlyAdds(w, c) {          // c is w with accents or tildes put in, nothing taken out
    if (w.length !== c.length) return false;
    for (var i = 0; i < w.length; i++) if (w[i] !== c[i] && BASE[c[i]] !== w[i]) return false;
    return true;
  }
  var MIN = 4;
  function spellCandidates(w) {
    var hits = {}, count = 0;
    function test(c) { if (c !== w && c.length >= MIN && !hits[c] && (WORDS[c] || FORMS[c])) { hits[c] = 1; count++; } }
    var L = w.length, i, c;
    // swapped neighbours
    for (i = 0; i < L - 1; i++) if (w[i] !== w[i + 1]) test(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
    // a doubled letter dropped or added
    for (i = 0; i < L - 1; i++) if (w[i] === w[i + 1]) test(w.slice(0, i) + w.slice(i + 1));
    for (i = 0; i < L; i++) test(w.slice(0, i) + w[i] + w.slice(i));
    // h dropped or added
    for (i = 0; i <= L; i++) test(w.slice(0, i) + 'h' + w.slice(i));
    for (i = 0; i < L; i++) if (w[i] === 'h') test(w.slice(0, i) + w.slice(i + 1));
    // the usual look-alike letters
    var pairs = [['b', 'v'], ['v', 'b'], ['s', 'z'], ['z', 's'], ['s', 'c'], ['c', 's'], ['z', 'c'], ['c', 'z'], ['g', 'j'], ['j', 'g'], ['y', 'i'], ['ll', 'y'], ['y', 'll'], ['qu', 'k'], ['k', 'qu'], ['x', 's'], ['s', 'x']];
    pairs.forEach(function (p) { var k = -1; while ((k = w.indexOf(p[0], k + 1)) >= 0) test(w.slice(0, k) + p[1] + w.slice(k + p[0].length)); });
    return Object.keys(hits);
  }

  window.EsProof = { spell: function (w) { build(); return spellCandidates(w); }, proof: proof, build: build, known: function (w) { build(); return known(lc(w)); }, _: { FORMS: FORMS, NOUN: NOUN, ADJ: ADJ, WORDS: WORDS } };
})();
