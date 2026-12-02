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
  var DUAL = 'jurado juez fiscal auxiliar extra fa tranvía gestión capital guía policía orden frente cura corte coma parte radio mar final margen moral editorial terminal cometa pendiente cólera vocal trompeta cámara mañana pavo clave cólera lente puente bebé pijama cava gallina poeta culpable doctor cabo cuenta'.split(' ');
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
  var DETS2 = {}; 'mucho poco otro este ese aquel algún ningún nuestro demasiado tanto cuánto'.split(' ').forEach(function (d) {
    var b = /^(?:est|es)e$/.test(d) ? d.slice(0, -1) : d === 'aquel' ? 'aquell' : /ún$/.test(d) ? d.slice(0, -2) + 'un' : d.slice(0, -1);
    DETS2[d] = ['m', 's']; DETS2[b + 'a'] = ['f', 's']; DETS2[b + 'os'] = ['m', 'p']; DETS2[b + 'as'] = ['f', 'p'];
  });
  DETS2.varios = ['m', 'p']; DETS2.varias = ['f', 'p'];
  var HE_VERB = /^(?:trabaja|vive|quiere|tiene|habla|estudia|dice|sabe|puede|viene|va|lee|escribe|compra|hace|conoce|necesita|piensa|cree|juega|duerme|llega|sale|come|está|es|fue|era|estaba|tenía|quería|vivía|trabajaba|dijo|hizo|llegó|salió|compró|comió|trabajó|vivió|llamó|quiso|pudo|tuvo|murió|nació)$/;
  var SHADE = /^(?:oscuro|claro|marino|perla|oliva|botella|hueso|cielo|pastel|fuerte|vivo|menta|limón|turquesa|eléctrico|brillante|pálido|intenso|encendido|apagado)$/;
  var COLOUR = /^(?:blanco|azul|verde|rojo|gris|negro|amarillo|marrón|rosa|café)$/;
  var NOUN_INVAR = /(?:is|us|as)$(?<!(?:c|t|r|n|s|m|l|d|j|g|v|b|p|ñ|z|i|u|e)as$)|(?:sis|tis|lunes|martes|miércoles|jueves|viernes|virus|paraguas|cumpleaños|país|mes|interés|inglés|francés|autobús|gafas|tesis|crisis|análisis|paréntesis|oasis|lavaplatos|abrelatas|sacacorchos|rascacielos|portaviones|salvavidas|guardaespaldas|parabrisas|paracaídas|tocadiscos|lavamanos|pasamanos|microondas|limpiaparabrisas)$/, WORDS_S = setOf('antes después más menos tres seis dos adiós entonces lejos apenas quizás además jamás atrás detrás través gris feliz compás estrés bus gas dios tos autobuses sus mis tus los las nos les tenis jeans'.split(' '));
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
    'zetas lijar lijamos lijado halar potrero comparsa chicha botar botado botada botamos gravar cepas ladea distar caldos calar pardos morral canon expires'.split(' ').forEach(addWord);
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
        if (t.group === 'compound' || /^(?:perfecto|plusc|futperf|condperf|perfsubj|pluscsubj)$/.test(t.key)) return;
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
    MORE_M.forEach(function (x) { if (!NOUN[x]) { addWord(x); putNoun(x, 'm', 's', false); plurals(x).forEach(function (pl) { addWord(pl); putNoun(pl, 'm', 'p', false); }); } });
    MORE_F.forEach(function (x) { if (!NOUN[x]) { addWord(x); putNoun(x, 'f', 's', false); plurals(x).forEach(function (pl) { addWord(pl); putNoun(pl, 'f', 'p', false); }); } });
    /* widen the trusted word list */
    function soft(w) { w = lc(w); if (!w || !/^[\p{L}]+$/u.test(w)) return; var o = FOLD[fold(w)]; if (o) { for (var k in o) if (k !== w) return; } addWord(w); }
    function eat(list) { (list || []).forEach(function (e) { String((e && (e.es || e)) || '').split(/[\s/,()¿?¡!.]+/).forEach(soft); }); }
    if (window.WORD_RANK) { eat(window.WORD_RANK.words); eat(window.WORD_RANK.verbs); eat(window.WORD_RANK.phrases); }
    eat(window.IDIOMS); eat(window.CONNECTORS && (Array.isArray(window.CONNECTORS) ? window.CONNECTORS : null));
    /* adjectives widen the word list with all forms */
    Object.keys(ADJ).forEach(function (k) { addWord(k); });
    Object.keys(NOUN).forEach(function (k) { addWord(k); });
  }
  /* hací, podo, ponimos: an irregular verb with the regular endings; only spellings that are no Spanish word */
  var REGULAR = null;
  function regularised(w) {
    if (!REGULAR) {
      REGULAR = Object.create(null);
      (window.VERBS || []).forEach(function (v) { if (/se$/.test(v.inf)) return; ['presente', 'preterito', 'futuro', 'condicional', 'presubj'].forEach(function (t) { var f, g; try { f = E.conjugate(v, t); g = E.conjugate({ inf: v.inf, en: v.en }, t); } catch (e) { return; } g.forEach(function (x, i) { if (x && f[i] && deacc(x) !== deacc(f[i]) && /^[\p{L}]+$/u.test(x) && !/[óé]n$/.test(x)) REGULAR[x] = v.inf; }); }); });
    }
    return !FORMS[w] && !WORDS[w] && !NOUN[w] && !ADJ[w] && !FREQ[w] && REGULAR[w] || '';
  }
  var MORE_M = 'error idioma mensaje correo problema consejo edificio barrio apartamento negocio proyecto informe documento contrato formulario servicio producto precio resultado motivo peligro miedo silencio ruido cuaderno lápiz bolígrafo libro periódico artículo capítulo ejercicio examen curso idioma viaje paseo regalo favor plan sueño recuerdo momento lugar sitio pueblo país mundo parque museo hotel restaurante mercado supermercado almacén banco aeropuerto vestido zapato pantalón abrigo sombrero cuchillo plato vaso tenedor mueble espejo balcón jardín árbol río mar lago bosque cerro cuerpo brazo pie ojo dedo pelo estómago corazón dolor jarabe médico hospital equipo partido juego deporte concierto baile teléfono celular computador programa archivo aparato carro bus avión barco camión tiquete pasaje'.split(' '),
    MORE_F = 'persona cosa idea noticia palabra frase pregunta respuesta historia carta reunión fiesta cita clase escuela universidad oficina empresa tienda casa cocina sala habitación ventana puerta pared mesa silla cama lámpara nevera llave ropa camisa camiseta falda chaqueta bolsa maleta cartera comida sopa carne fruta verdura ensalada leche cerveza botella taza cuchara cabeza mano pierna espalda boca nariz cara enfermedad gripa medicina pastilla ciudad calle plaza playa montaña isla iglesia película canción música guitarra foto cámara televisión pantalla red computadora aplicación contraseña tarjeta cuenta deuda plata moneda decisión opinión razón situación información educación experiencia oportunidad solución relación conversación dirección distancia semana tarde noche vez hora edad vida muerte salud suerte verdad mentira libertad seguridad felicidad tristeza alegría lluvia nieve tormenta nube flor planta'.split(' ');
  var PERSON_CATS = { people: 1, professions: 1, career: 1, relationships: 1, relaciones: 1 };
  function putNoun(w, g, n, person) {
    if (SMALLSET[w] || ADJNOUN[w]) return;
    var o = NOUN[w];
    if (o) { if (o.g !== g) o.g = null; if (o.n !== n) o.n = null; if (person) o.person = true; return; }
    var sing = w.replace(/(ces)$/, 'z').replace(/(es)$/, '').replace(/s$/, '');
    var amb = P_NOUN_DUAL[w] || P_NOUN_DUAL[sing] || P_NOUN_DUAL[w.replace(/s$/, '')] || PERSON_END.test(w) || P_PERSON[w] || P_PERSON[sing] || (g === 'm' && /(ción|sión|xión|dad|tad|tud|umbre)(es)?$/.test(w));
    NOUN[w] = { g: amb ? null : g, n: n === 'p' ? 'p' : INVAR_NOUN.test(w) ? null : n, person: !!(person || PERSON_ISH.test(w)) };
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

      /* 1b. el trabaja: él */
      if (w === 'el' && !t.allcap && n1 && n1.adj && !isName(n1) && (!p1 || !t.adj || /^(?:y|pero|que|porque|cuando|si|entonces)$/.test(p1.lw))) {
        var ke = i + 1; while (T[ke] && T[ke].adj && ke < i + 3 && /^(?:no|me|te|se|le|les|nos|ya|siempre|nunca|también)$/.test(T[ke].lw)) ke++;
        var ve = T[ke]; if (ve && ve.adj && HE_VERB.test(ve.lw)) add(t.s, t.e, 'If this means "he", does it need an accent? Look again.');
      }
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
          var wrongN = nn.n && d[1] !== nn.n && !(/^un/.test(w) && p1 && t.adj && p1.lw === 'y');
          if (wrongG && wrongN) add(t.s, n1.e, '"' + t.w + ' ' + n1.w + '" does not match in gender and number. Which article does "' + n1.w + '" take? Look again.');
          else if (wrongG) add(t.s, n1.e, 'Does "' + t.w + '" match the gender of "' + n1.w + '"? Look again.');
          else if (wrongN) add(t.s, n1.e, 'Does "' + t.w + '" match the number of "' + n1.w + '" (one or many)? Look again.');
        }
      }

      /* 3a. mucho, otro, este and the like with noun */
      if (DETS2[w] && nextAdj && !DETS[w]) {
        var nq = NOUN[n1.lw], dq = DETS2[w];
        if (nq && n1.lw !== 'azúcar' && !(w === 'poco' && p1 && /^(?:tan|muy|son|es|está|están|era|eran|estaba|estaban|fue|fueron|sea|sean|un|algo|bastante)$/.test(p1.lw)) && !(/^(?:poc|much|tant)/.test(w) && /ic[oa]s?$/.test(n1.lw)) && !(FORMS[n1.lw] && !(/^(?:algun|vari|much|otr|poc|ningun)[oa]s$/.test(w) && FORMS[n1.lw].every(function (x) { return x[0] === 'participio'; }))) && !ADJ[n1.lw] && !nq.person && !P_TIME[n1.lw] && !NONVERB[n1.lw]) {
          if (nq.g && dq[0] !== nq.g) add(t.s, n1.e, 'Does "' + t.w + '" match the gender of "' + n1.w + '"? Look again.');
          else if (nq.n && dq[1] !== nq.n) add(t.s, n1.e, 'Does "' + t.w + '" match the number of "' + n1.w + '" (one or many)? Look again.');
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
      if (nextAdj && NOUN[w] && ADJ[n1.lw] && !NOUN[n1.lw] && !FORMS[n1.lw] && !P_TIME[w] && !P_SKIPN[w] && !P_ADVADJ[n1.lw] && !participial(w) && !(COLOUR.test(n1.lw) && n2 && n2.adj && SHADE.test(n2.lw))) {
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

      /* 4b. una persona muy simpático, el libros */
      if (NOUN[w] && nextAdj && /^(?:muy|más|tan|bastante)$/.test(n1.lw) && n2 && n2.adj && ADJ[n2.lw] && !NOUN[n2.lw] && !FORMS[n2.lw] && !P_TIME[w] && !P_ADVADJ[n2.lw] && p1 && t.adj && /^(?:un|una|unos|unas)$/.test(p1.lw)) {
        var gd = /s$/.test(p1.lw) ? 'p' : 's', gg = /^una/.test(p1.lw) && !P_NOEL[w] ? 'f' : 'm', a4 = ADJ[n2.lw];
        if ((a4.g && a4.g !== gg && !P_NOEL[w]) || (a4.n && a4.n !== gd)) add(n2.s, n2.e, 'Does "' + n2.w + '" match "' + p1.w + ' ' + t.w + '"? Look again.');
      }
      if (/^(?:el|un|una)$/.test(w) && nextAdj && !(p1 && t.adj && p1.lw === 'y') && !NOUN_INVAR.test(n1.lw) && pluralNoun(n1.lw) && !WORDS_S[n1.lw] && !(FORMS[n1.lw] && w === 'el' && FORMS[n1.lw].some(function (r) { return r[1] === 'tú'; }))) add(t.s, n1.e, 'Does "' + t.w + '" match "' + n1.w + '" (one or many)? Look again.');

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
        else if (/^(?:dudo|dudas|duda|dudamos|dudan)$/.test(w) && !(p1 && (DETS[p1.lw] || p1.lw === 'no' || p1.lw === 'sin')) && n1 && n1.adj && (n1.lw === 'que' || n1.lw === 'mucho' && n2 && n2.lw === 'que')) vi = n1.lw === 'que' ? i + 2 : i + 3;
        else if (/^(?:alegro|alegra|alegramos|molesta|encanta|gusta|gustaría|encantaría|sorprende|enoja|entristece|preocupa|fastidia|duele|importa)$/.test(w) && p1 && t.adj && /^(?:me|te|le|nos|les)$/.test(p1.lw) && n1 && n1.adj) { var m7 = n1.lw === 'mucho' ? i + 2 : i + 1; if (T[m7] && T[m7].lw === 'de') m7++; if (T[m7] && T[m7].adj && T[m7].lw === 'que') vi = m7 + 1; }
        else if (/^(?:pena|tristeza|rabia|miedo|lástima|risa|gusto)$/.test(w) && p1 && /^(?:da|dio|daba)$/.test(p1.lw) && n1 && n1.adj && n1.lw === 'que') vi = i + 2;
        else if (w === 'antes' && n1 && n1.adj && n1.lw === 'que' && n2 && n2.adj && (FORMS[n2.lw] || DETS[n2.lw])) vi = i + 2;
        else if (/^(?:busco|buscamos|buscan|necesito|necesitamos|quiero|queremos)$/.test(w) && n1 && n1.adj) { var k8 = n1.lw === 'a' ? i + 2 : i + 1; if (T[k8] && T[k8].lw === 'alguien' && T[k8 + 1] && T[k8 + 1].lw === 'que') vi = k8 + 2; }
        else if (w === 'con' && p1 && /^(?:basta|bastaba)$/.test(p1.lw) && n1 && n1.lw === 'que') vi = i + 2;
        else if (/^(?:pidió|pidieron|pedí|pedimos|recomiendo|recomienda|recomendó|aconsejo|aconsejó|prohibió)$/.test(w) && n1 && n1.adj && n1.lw === 'que') { vi = i + 2; }
        else if (w === 'nadie' && n1 && n1.adj && n1.lw === 'que' && p1 && /^(?:hay|conozco|conoce|conocemos|encuentro|encontré|había|a)$/.test(p1.lw) && clauseHas(T, i, text, /^no$/) && !clauseHas(T, i, text, /^(?:digas|diga|cuentes|cuente|dije|dijo|dices|digo)$/)) vi = i + 2;
        else if ((w === 'antes' || w === 'sin') && ((n1 && n1.adj && n1.lw === 'que' && w === 'sin') || (w === 'antes' && n1 && n1.lw === 'de' && n2 && n2.lw === 'que'))) { vi = w === 'sin' ? i + 2 : i + 3; }
        if (vi < 0) return;
        // optional subject pronoun / negation / clitics before the verb
        var j = vi, skipped = 0;
        while (T[j] && T[j - 1] && T[j].adj && skipped < 3 && (CLITIC[T[j].lw] || ADVSKIP[T[j].lw] || pronounGroup(T[j].lw, T[j].w))) { j++; skipped++; }
        // the subject before the verb: Ana, el presupuesto, los vecinos del barrio
        if (T[j] && T[j].adj) {
          if (isName(T[j])) { while (T[j] && T[j].adj && isName(T[j])) j++; }
          else if (/^(?:el|la|los|las|mi|mis|tu|tus|su|sus|nuestro|nuestra|este|esta|ese|esa|un|una)$/.test(T[j].lw) && T[j + 1] && T[j + 1].adj && (NOUN[T[j + 1].lw] || P_COLL[T[j + 1].lw]) && !(ART_AMBIG_PRON[T[j].lw] && FORMS[T[j + 1].lw])) { j += 2; if (T[j] && T[j].adj && ADJ[T[j].lw] && !FORMS[T[j].lw]) j++; }
          while (T[j] && T[j].adj && (CLITIC[T[j].lw] || ADVSKIP[T[j].lw])) j++;
        }
        var v = T[j]; if (!v || !v.adj || isName(v)) return;
        if (/^(?:está|estás|están)$/.test(v.lw)) { add(v.s, v.e, 'After "' + triggerText(T, i, vi) + '" Spanish usually wants the subjunctive. Is "' + v.w + '" the right form? Look again.'); return; }
        if (!FORMS[v.lw] || NONVERB[v.lw] || ((NOUN[v.lw] || ADJ[v.lw]) && !(T[j - 1] && T[j - 1].adj && j > vi && (/^(?:me|te|se|le|les|nos|no)$/.test(T[j - 1].lw) || pronounGroup(T[j - 1].lw, T[j - 1].w))))) return;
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
      if (regularised(w) && !t.allcap) { add(t.s, t.e, 'This verb (' + regularised(w) + ') is irregular here. Is "' + t.w + '" right? Look again.'); continue; }
      /* 7d. mi amigos, mis amigo */
      if (/^(?:mi|tu|su)$/.test(w) && nextAdj && pluralNoun(n1.lw) && (w !== 'tu' || !FORMS[n1.lw]) && !(w === 'mi' && p1 && t.adj && PREP[p1.lw] && (NOUN[n1.lw].n === null || n2 && n2.adj && !/^(?:y|en|de|con|para|por|a|el|la)$/.test(n2.lw)))) add(t.s, n1.e, 'Does "' + t.w + '" match "' + n1.w + '" (one or many)? Look again.');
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

    stock(text, T, add);

    out.sort(function (a, b) { return a.start - b.start || b.end - a.end; });
    var res = [], lastEnd = -1;
    out.forEach(function (o) { if (o.start >= lastEnd) { res.push(o); lastEnd = o.end; } });
    return res;
  }

  /* ---------- the stock mistakes of English speakers ----------
   * Each rule is a pattern that is wrong wherever it stands, or is checked by a function on the words it caught. */
  var NUMW = 'un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciséis|diecisiete|dieciocho|diecinueve|veinte|veintiún|veintiuno|veintiuna|veintidós|veintitrés|veinticuatro|veinticinco|veintiséis|veintisiete|veintiocho|veintinueve|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|ciento|\\d+';
  function rx(src) { return new RegExp('(?<![\\p{L}])' + src + '(?![\\p{L}])', 'giu'); }
  function inf(w) { w = lc(w); var cl = /^(.+[aeií]r)(?:me|te|se|nos|lo|la|le|los|las|les){1,2}$/.exec(deacc(w)); if (cl && isInf(cl[1])) w = cl[1]; return isInf(w) && !/^(?:poder|deber|ser|saber|placer|parecer|haber|mar|lugar|hogar|par|bar|mujer|ayer|taller|amanecer|atardecer|anochecer|cantar|andar|pesar|azar|bazar|altar|collar|militar|popular|similar|familiar|particular|regular|celular|titular|singular|nadar)$/.test(w) || /^(?:nadar|cantar|andar)$/.test(w); }
  function ger(w) { var r = FORMS[lc(w)]; return !!r && r.every(function (x) { return x[0] === 'gerundio'; }); }
  function only(w, tenses) { var r = FORMS[lc(w)]; return !!r && !NOUN[lc(w)] && !ADJ[lc(w)] && !NONVERB[lc(w)] && r.every(function (x) { return tenses.indexOf(x[0]) >= 0; }); }
  function person(w, list) { var r = FORMS[lc(w)]; return !!r && !NOUN[lc(w)] && !ADJ[lc(w)] && !NONVERB[lc(w)] && r.every(function (x) { return x[0] !== 'gerundio' && x[0] !== 'participio' && list.indexOf(x[1]) >= 0; }); }
  function clauseHas(T, i, text, re) { for (var k = i - 1; k >= 0; k--) { if (/[.!?\n;]/.test(text.slice(T[k].e, T[k + 1].s))) return false; if (re.test(T[k].lw)) return true; } return false; }
  var COUNTRY = 'Canadá|Colombia|México|Inglaterra|Irlanda|Escocia|Australia|España|Francia|Alemania|Italia|Estados Unidos|Londres|Toronto|Bogotá|Nueva York|California|Texas|Brasil|Perú|Chile|Argentina';
  var FAMILY = 'hermano|hermana|hermanos|hermanas|madre|mamá|padre|papá|padres|papás|abuelo|abuela|abuelos|amigo|amiga|amigos|amigas|hijo|hija|hijos|hijas|novio|novia|esposo|esposa|tío|tía|primo|prima|primos|jefe|jefa|profesor|profesora|vecino|vecina|compañero|compañera';
  var NEEDS_A = 'Before a person Spanish puts "a" here (veo a mi hermana). Look again.';
  var RULES = [
    [rx('(?:la|una|esta|esa|las|unas|mucha) (?:problemas?|sistemas?|clima|idiomas?|mapas?|planetas?|poemas?|dilemas?|síntomas?|diplomas?|esquemas?|dramas?|fantasmas?)'), 'This noun ends in -a but is masculine. Look at the word before it.'],
    [rx('(?:una|esta|esa) (?:programa|tema|día)'), 'This noun ends in -a but is masculine. Look at the word before it.'], [rx('(?:la|las) días?'), '"Día" is masculine. Look at the word before it.'],
    [rx('(?:el|un|este|ese|los|unos) (?:manos?|fotos?|motos?)'), 'This noun ends in -o but is feminine. Look at the word before it.'],
    [rx('(?:mucho|muchos|poco|tanto|todo el|otro|este|ese|muchas) gente'), '"Gente" is feminine and singular. Look again.'],
    [rx('(?:cuyo|cuya|cuyos|cuyas) (?:el|la|los|las|su)'), '"Cuyo" stands in the place of the article. Look again.'],
    [rx('(?:est(?:oy|ás|á|amos|án)) (?:totalmente |muy )?de acuerdo a'), '"Estar de acuerdo" goes with "con" a person and "en" a point. Look again.'],
    [rx('esper(?:o|as|a|amos|an|ando|é|ar|aba) por (?:el|la|un|una|mi) (?:bus|autobús|tren|taxi|avión|metro|respuesta|amigo|amiga|hermano|hermana)'), 'For waiting for something Spanish uses "esperar" with no "por". Look again.'],
    [rx('llam(?:o|é|ó|ar|a|aré|aste)(?: \\p{L}+){0,4} para atrás'), '"To call back" is "devolver la llamada". Look again.'],
    [rx('desde (?:' + NUMW + '|muchos|varios) (?:años?|meses|mes|días?|semanas?|horas?)'), '"For" a length of time up to now is "desde hace". Look again.'],
    [rx('(?:di|dio|dimos|dieron|doy|da|dado|daba) cuenta que'), '"Darse cuenta" goes with "de que". Look again.'],
    [rx('(?:realicé|realizó|realizo|realizamos|realizaron) que'), '"To realise" is "darse cuenta de que". Look again.'],
    [rx('se (?:me|te|le|nos|les) (?:olvidó|perdió|cayó|quedó|acabó|rompió|dañó) (?:mis|tus|sus|los|las|unos|unas|dos|tres)'), 'Several things: is the verb plural? Look again.'],
    [/(?:^|[.!?] |yo )[Ss]ueño de (?=\p{L}+[aei]r)/gu, 'The verb "soñar" goes with "con". Look again.'],
    [rx('(?:hacer|hago|hice|hizo|hacemos|hacen|hicimos|hicieron|haciendo|haré) (?:una|la|esta|esa|mi|muchas) decisi(?:ón|ones)'), 'You make a decision with "tomar" in Spanish. Look again.'],
    [rx('visit(?:é|o|ó|amos|aron|ar|a|an|aba) (?:a|al) (?:la |una |el |un |esa |esta )?(?:ciudad|museo|país|pueblo|playa|castillo|parque|iglesia|centro|isla)'), '"Visitar" takes "a" only before a person. Look again.'],
    [rx('(?:voy|vas|va|vamos|van|fui|fue|fuimos|fueron|ir|iba) a (?:trabajo|escuela|parque|banco|médico|mercado|playa|tienda|oficina|universidad|aeropuerto|gimnasio|centro|museo|hospital|restaurante)'), 'This place needs its article (al, a la). Look again.', function (m, text) { return !/^\s+(?:abierto|cerrado|y|en|por)/.test(text.slice(m.index + m[0].length)); }],
    [rx('en el (?:sábado|domingo)(?! (?:santo|de))'), 'With days Spanish uses just "el" (el lunes), no "en". Look again.'],
    [rx('más (\\p{L}+) de (?:el|la|los|las) (?:anterior|anteriores|otro|otra|otros|otras|tuyo|tuya|suyo|suya|mío|mía)'), '"More ... than" is "más ... que". Look again.'],
    [rx('(?:él|ella|ellos|ellas|usted) (?:no )?(?:es|son) en (?:la|el|mi|su|tu|casa)'), 'For where someone is, Spanish uses "estar". Look again.'],
    [rx('la (?:agua|águila|alma|hambre|aula|hacha|ave)'), 'Before a noun that starts with a stressed a, Spanish says "el" (el agua fría). Look again.'],
    [rx('(?:est(?:oy|ás|á|amos|án)|estaba[ns]?|estuv[eo]) (?:totalmente |muy )?de acuerdo de'), '"Estar de acuerdo" goes with "con" a person and "en" a point. Look again.'],
    [rx('(?:habían|hubieron|habrán) (?:muchos|muchas|unos|unas|dos|tres|cuatro|cinco|diez|varios|varias|pocos|pocas|algunos|algunas|demasiados|demasiadas|tantos|tantas|más|personas|problemas|cosas|niños)'), 'For "there was" and "there were" the verb stays singular: había. Look again.'],
    [rx('(?:pienso|piensas|piensa|pensamos|piensan|pensando|planeo|planeamos|espero|esperamos|decidí|decidió|decidimos) de (\\p{L}+)'), 'This verb takes the infinitive with no "de". Look again.', function (m) { return inf(m[1]); }],
    [rx('(?:sigo|sigues|sigue|seguimos|siguen|seguí|siguió|seguía) a (\\p{L}+)'), 'After "seguir" comes the -ando or -iendo form. Look again.', function (m) { return inf(m[1]); }],
    [rx('(?:soy|eres|somos) en'), 'For where you are, Spanish uses "estar". Look again.', function (m, text) { return !/^\s+(?:mi|la|el|lo) (?:opinión|fondo|realidad)/.test(text.slice(m.index + m[0].length)); }],
    [rx('(?:soy|eres|somos)(?: muy| tan| un poco| bastante)? (?:cansad|ocupad|content|preocupad|sentad|emocionad|interesad|perdid)[oa]s?(?! [pd]or)'), 'How you are now takes "estar". Look again.'],
    [rx('(?:soy|eres|somos) (?:' + COUNTRY + ')'), 'Where you are from takes "ser de". Look again.'],
    [rx('muy (?:gusto|hambre|sed|sueño|miedo|prisa|suerte|ganas|gente|dinero|plata|tiempo)'), '"Muy" goes before an adjective. Before a noun it is "mucho" or "mucha". Look again.'],
    [rx('tengo (?:hambre|sed|sueño|frío|calor|miedo) mucho'), '"Mucho" or "mucha" goes before the noun. Look again.'],
    [rx('qué es (?:tu|su|el) (?:nombre|apellido|número|dirección|correo|teléfono|fecha|cumpleaños|problema|precio|color favorito|comida favorita)'), 'To ask which one it is, Spanish uses "cuál". Look again.'],
    [rx('(?:yo|tú|él|ella) (?:no )?(?:gusto|gustas|encanto)'), 'With "gustar" the thing liked is the subject: me gusta. Look again.', function (m) { return /^yo/i.test(m[0]) || !/encanto/i.test(m[0]); }],
    [rx('(?:yo|mi) (?:me )?(?:gusta|gustan|encanta|encantan|duele|duelen|interesa)'), 'Say "a mí me gusta" or just "me gusta". Look again.', function (m, text) { return !/\ba $/i.test(text.slice(Math.max(0, m.index - 2), m.index)); }],
    [/(?<![Dd]e )(?<!\p{L})[Dd]ónde (?:eres|son ustedes|es usted)\?/gu, 'Where someone is from is "de dónde". Look again.'],
    [rx('mi llamo'), '"Me", not "mi", goes before a verb. Look again.'], [rx('me llamo es'), 'Say "me llamo" or "mi nombre es", not both. Look again.'],
    [rx('(?:voy|vas|vamos|van) (\\p{L}+)'), 'Between "ir" and the infinitive goes "a". Look again.', function (m, text) { return inf(m[1]) && !/^(?:nos|me|te) /i.test(text.slice(Math.max(0, m.index - 4), m.index)); }],
    [rx('(?:tengo|tienes|tiene|tenemos|tienen|tuve|tenía) (\\p{L}+)'), '"Have to" is "tener que". Look again.', function (m) { return inf(m[1]); }],
    [rx('(?:quiero|quieres|quiere|queremos|quieren|puedo|puedes|puede|podemos|pueden|debo|debes|debemos|prefiero|necesito|necesitas|espero) a (\\p{L}+)'), 'This verb takes the infinitive with no "a". Look again.', function (m) { return inf(m[1]); }],
    [rx('(?:necesito|necesitas|necesitamos|quiero|puedo|prefiero) de (\\p{L}+)'), 'This verb needs no "de". Look again.', function (m) { return inf(m[1]); }],
    [rx('necesit(?:o|as|a|amos|an) de (?:dinero|plata|ayuda|tiempo|agua|un|una|más)'), 'This verb needs no "de". Look again.'],
    [rx('(?:quiero|puedo|necesito|debo|prefiero|quieres|puedes|quiere|podemos|pueden|quieren) (\\p{L}+)'), 'After this verb comes the infinitive. Look again.', function (m, text) { return only(m[1], ['presente']) && !/^(?:es|son)$/i.test(m[1]) && !/(?:si|que|como|cuando) $/i.test(text.slice(Math.max(0, m.index - 7), m.index)) && !/^\s*,/.test(text.slice(m.index + m[0].length - m[1].length - 2, m.index + m[0].length - m[1].length)); }],
    [rx('(?:un otro|una otra|unos otros|unas otras)'), '"Otro" takes no "un". Look again.'],
    [rx('(?:ver|visitar|llamar|ayudar|invitar|conocer|visitando|buscar|vi|veo|vimos|conozco|conocí|visité|visitamos|visito|llamé|llamo|ayudé|ayudo|invité|invito|extraño|abracé|besé|esperé|hablé|hablo|odio|amo|quiero mucho) (?:mi|tu|su|mis|tus|sus|nuestro|nuestra|nuestros|nuestras) (?:' + FAMILY + ')'), NEEDS_A, function (m) { return !/^hablo|^hablé/i.test(m[0]) || true; }],
    [rx('(?:interesad[oa]s?) (?:a|de)'), '"Interesado" goes with "en" or "por". Look again.', function (m, text) { return !/(?:más|uso|menos) $/.test(text.slice(Math.max(0, m.index - 5), m.index)); }],
    [rx('depend(?:e|en|o|emos|ía|ió|erá|er) en(?! gran| buena)'), '"Depender" goes with "de". Look again.'],
    [rx('consist(?:e|en|ía|ió) de'), '"Consistir" goes with "en". Look again.'], [rx('(?:cas(?:ado|ada|ados|adas|arme|arte|arse|arnos|ó|é|aron|amos)) a (?:un|una|mi|su|tu|\\p{Lu}\\p{Ll}+)'), '"Casarse" goes with "con". Look again.'], [rx('enamorad[oa]s? con'), '"Enamorado" goes with "de". Look again.'],
    [rx('(?:empiezo|empieza|empiezas|empezamos|empiezan|empecé|empezó|empezaron|comienzo|comienza|comencé|comenzó|comenzaron|aprendo|aprendí|aprendió|aprendemos|aprendiendo|empezar|comenzar) (\\p{L}+)'), 'Between this verb and the infinitive goes "a". Look again.', function (m) { return inf(m[1]); }],
    [rx('(?:acabo|acabas|acaba|acabamos|acaban|traté|trato|trata|tratamos|dejé de de|terminé|terminó|terminamos) (\\p{L}+)'), 'Between this verb and the infinitive goes "de". Look again.', function (m) { return inf(m[1]); }],
    [rx('antes (\\p{L}+)'), 'Before an infinitive it is "antes de". Look again.', function (m) { return inf(m[1]); }],
    [rx('(?:sin|para|antes de|después de|en vez de|además de|a pesar de|con|por) (\\p{L}+)'), 'After a preposition Spanish uses the infinitive, not -ando or -iendo. Look again.', function (m) { return ger(m[1]); }],
    [rx('(?:gusta|encanta|odio|prefiero|quiero|puedo|necesito|decidí) (\\p{L}+)'), 'Here Spanish uses the infinitive, not -ando or -iendo. Look again.', function (m) { return ger(m[1]); }],
    [rx('(?:soy|eres|somos|son) (\\p{L}+)'), 'The -ando and -iendo form goes with "estar". Look again.', function (m) { return ger(m[1]); }],
    [rx('(?:estoy|estás|está|estamos|están) (\\p{L}+)'), 'After "estar" comes the -ando or -iendo form, not the infinitive. Look again.', function (m) { return inf(m[1]); }],
    [rx('(?:estoy|estás|está) (?:un|una) (?:' + PROFESSIONS.join('|') + ')'), 'What someone does takes "ser". Look again.'],
    [rx('(?:soy|eres|estoy|estás) (?:' + NUMW + '|veinti\\p{L}+|\\p{L}+ y \\p{L}+) años'), 'Age takes "tener". Look again.'],
    [rx('cada (?:días|semanas|meses|años|horas|personas|noches|mañanas|veces)'), 'After "cada" the noun is singular. Look again.'],
    [rx('(?:mucho gracias|muchos gracias|mucha gracias|buenas días|buenos noches|buenos tardes|buena días|buen noches|buen tardes|muy gracias)'), 'Look at the endings of this greeting again.'],
    [rx('nadie no'), '"Nadie" before the verb takes no "no". Look again.'],
    [/(?<=[\p{L},] )y (?=(?:i|hi)(?![eoaéóá])\p{L})/giu, 'Before a word that starts with the sound i, "y" becomes "e". Look again.', function (m, text) { return !/^\p{Lu}/u.test(text.slice(m.index + 2)) || /^In?gl/i.test(text.slice(m.index + 2)); }],
    [/(?<=[\p{L},] )o (?=(?:o|ho)\p{L}{2})/giu, 'Before a word that starts with the sound o, "o" becomes "u". Look again.'],
    [/¿(?:Donde|Cual|Cuales|Cuanto|Cuanta|Cuantos|Cuantas|Quien|Quienes)(?!\p{L})/gu, 'Does this question word need an accent? Look again.'],
    [/¿(?:Que (?:hora|es|haces|hace|tal|quieres|quiere|pasa|pasó|te gusta)|Como (?:te llamas|se llama|estás|está|estas|esta|te va|se dice))(?!\p{L})/gu, 'Does this question word need an accent? Look again.'],
    [rx('(?:dias|tambien|adios|despues|ademas|quizas|aqui|alli|todavia|estan|asi|jovenes|musica|telefono|rapido|facil|dificil|pais|tio|mio|dificiles|faciles|ultimo|ultima|unico|unica|numero|pagina|simpatico|simpatica|economico|politica|proximo|proxima)'), 'Does this word need an accent? Look again.'],
    [rx('gracias para (?:la|el|los|las|tu|su|todo|\\p{L}+[aei]r)'), '"Gracias" goes with "por". Look again.'],
    [rx('(?:tomó|toma|tomará|tomaron|tomaba) lugar'), '"To take place" is "tener lugar". Look again.'], [rx('(?:hace|hacía|hizo|hacen) sentido'), '"To make sense" is "tener sentido". Look again.'], [rx('(?:tuve|tuvimos|tuvieron|tuvo) un buen tiempo'), '"To have a good time" is "pasarla bien". Look again.'],
    [rx('en (?:el )?(?:lunes|martes|miércoles|jueves|viernes)(?! (?:santo|de))'), 'With days Spanish uses just "el" (el lunes), no "en". Look again.', function (m, text) { return !/^en (?:domingo|sábado|viernes)$/i.test(m[0]) || true; }],
    [rx('a yo (?:me|no me)'), 'After a preposition "yo" is "mí". Look again.'],
    [rx('(?:para|sin|por|de|en|a|con|hacia|sobre) yo'), 'After a preposition "yo" is "mí" (con: conmigo). Look again.', function (m, text) { return !/^\s+(?:ya|no|lo|la|me|te|le|se)?\s*\p{L}+/u.test(text.slice(m.index + m[0].length)) ; }],
    [rx('con (?:mí|ti|mi)(?=[\\s.,!?]|$)'), '"With me" and "with you" are one word: conmigo, contigo. Look again.', function (m, text) { return !/^con mi$/i.test(m[0]) || /^\s*(?:[.,!?]|$)/.test(text.slice(m.index + m[0].length)); }],
    [rx('(?:para|sin|por|a) tú'), 'After a preposition "tú" is "ti". Look again.', function (m, text) { return !/^\s+(?:y|\p{L}+s)(?!\p{L})/u.test(text.slice(m.index + m[0].length)); }],
    [rx('(?:mi \\p{L}+|él|ella) (?:acuesta|levanta|despierta|ducha) (?:a las|temprano|tarde)'), 'Getting up and going to bed take "se" here. Look again.'],
    [rx('mir(?:o|a|ando|amos|aba) por (?:mi|mis|tus|sus)'), '"To look for" is "buscar". Look again.'],
    [rx('(?:la|las) (?:lunes|martes|miércoles|jueves|viernes|sábados?|domingos?)'), 'The days of the week are masculine. Look again.'],
    [/(?<!\p{L})(?:con|a|de|para|al lado de) (?:señor|señora|señorita|doctor|doctora|profesor|profesora) (?=\p{Lu})/gu, 'When you talk about someone, señor and señora take "el" or "la". Look again.'],
    [rx('(?:un|una|mi|tu|su) grande (\\p{L}+)'), 'Before a noun "grande" is "gran". Look again.', function (m) { return !!NOUN[lc(m[1])]; }],
    [rx('(?<!por )más (?:bueno|buena|buenos|buenas|malo|mala) que'), 'Is this "mejor" or "peor"? Look again.'],
    [rx('(?:el|la|mi|su) (?:concierto|fiesta|reunión|clase|partido|boda|examen|cita|película) está (?:mañana|hoy|a las|el (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo))'), 'When something takes place, Spanish uses "ser". Look again.'],
    [rx('no (?:tengo|tienes|tiene|hay|veo|conozco|encuentro|quiero) (?:algún|alguna|algunos|algunas|alguien|algo)'), 'After "no" comes ningún, ninguna, nadie or nada. Look again.'],
    [rx('haber si'), 'Is this "a ver si"? Look again.'], [rx('(?:hechar|hechas de menos|hecho de menos|aser|haiga|haigan|nadien|\\p{L}+[ai]stes)'), 'Is this spelled right? Look again.', function (m) { return !/^(?:chistes|tristes|quistes|desgastes|contrastes|desastes)$/i.test(m[0]) && !NOUN[lc(m[0])] && !ADJ[lc(m[0])] && !FORMS[lc(m[0])] && !/(?:chiste|triste|despiste|quiste|resiste|existe|insiste|viste|asiste|consiste|desiste|persiste|embiste)s$/i.test(m[0]); }],
    [rx('(?<!no )sé a (?:mi|tu|su|mis|tus|sus)|no sé a (?:mi|tu|su|mis|tus|sus)'), 'For knowing a person Spanish uses "conocer". Look again.'],
    [rx('(?:amigo|amiga|hermano|hermana|libro|casa|carro|jefe|vecino) de mí'), '"Of mine" is "mío" or "mía", or use "mi". Look again.'],
    [/(?<!\p{L})[Yy]o llamo (?=\p{Lu})/gu, 'Your name takes "me": me llamo. Look again.'],
    [/(?:^|[.!?] )(\p{Lu}\p{Ll}+ndo) (?:es|no es|me gusta|puede ser)(?!\p{L})/gu, 'As the subject Spanish uses the infinitive, not -ando or -iendo. Look again.', function (m) { return ger(m[1]); }],
    [rx('(?:después de|antes de|además de|en vez de) (\\p{L}+)'), 'After a preposition Spanish uses the infinitive. Look again.', function (m) { return only(m[1], ['preterito', 'presente', 'imperfecto']); }],
    [rx('nunca no (?!me|te|se|le|les|nos|es)'), '"Nunca" before the verb takes no "no". Look again.'], [/(?:^|[.!?] )Nunca no (?=\p{L})/gu, '"Nunca" before the verb takes no "no". Look again.'],
    [rx('a pesar que'), 'The phrase is "a pesar de que". Look again.'], [rx('debido que'), 'The phrase is "debido a que". Look again.'],
    [rx('(?:es|era|está siendo) (?:muy |mucho |mucha )?(?:calor|viento)(?! de)'), 'For the weather Spanish uses "hacer". Look again.'],
    [rx('(?:le|les) (?:lo|la|los|las) (?:di|dio|doy|da|damos|dan|dije|dijo|digo|dice|doy|mandé|mandó|presté|prestó|expliqué|explicó|compré|compró|traje|trajo|voy|va|envié|regalé|pedí|mostré|conté|contó)'), 'Before lo, la, los, las the pronouns "le" and "les" become "se". Look again.'],
    [rx('son la una'), 'With "la una" the verb is singular. Look again.'],
    [rx('(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|veinte|treinta|cien) (\\p{L}+)'), 'Does this number go with one or many? Look again.', function (m, text) { var w = lc(m[1]), n = NOUN[w]; return !!n && n.n === 's' && !/s$/.test(w) && !ADJ[w] && !FORMS[w] && !P_TIME[w] && !/(?:las|la|capítulo|número|página|piso|canal|calle|carrera|de|por) $/i.test(text.slice(Math.max(0, m.index - 9), m.index)); }],
    [rx('más que (?:' + NUMW.replace('un|una|', '').replace('|cien', '') + '|la mitad)'), 'Before a number "more than" is "más de". Look again.', function (m, text) { return !/(?:no|nada|nunca|ni) [^.!?]*$/i.test(text.slice(Math.max(0, m.index - 40), m.index)) && !/^\s*(?:año|vez)/.test(text.slice(m.index + m[0].length)) && /^\s+(?:\p{L}+s)(?!\p{L})/u.test(text.slice(m.index + m[0].length)); }],
    [rx('(?:voy|vas|vamos|van) (?:la|el|las|los) (\\p{L}+)'), 'Where you are going takes "a". Look again.', function (m, text) { return !!NOUN[lc(m[1])] && !FORMS[lc(m[1])] && !P_TIME[lc(m[1])] && !/(?:nos|me|te) $/i.test(text.slice(Math.max(0, m.index - 4), m.index)) && !/^(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo|sábados|domingos|fin|fines)$/i.test(m[1]); }],
    [rx('(?:yo|tú|él|ella|nosotros|ellos|usted) también no'), '"Not either" is "tampoco". Look again.'],
    [rx('(?:dij|traj|conduj|traduj|produj)ieron'), 'This form has no i: dijeron, trajeron. Look again.'],
    [rx('(?:pus|tuv|estuv|hic|pud|quis|vin|sup|dij|traj)(?:í|ió)'), 'This verb takes -e and -o with no accent here: puse, tuvo. Look again.'],
    [rx('por la primera vez'), 'The set phrase is "por primera vez". Look again.'],
    [rx('tan (\\p{L}+) que (?:yo|tú|él|ella|nosotros|mi|tu|su|el mío|la mía)'), '"As ... as" is "tan ... como". Look again.', function (m, text) { var rest = text.slice(m.index + m[0].length); return /^(?:yo|tú|él|ella|nosotros)$/i.test(m[0].split(' ')[3]) ? /^\s*(?:[.,!?]|$)/.test(rest) : new RegExp('^ (?:' + FAMILY + ')\\s*(?:[.,!?]|$)').test(rest) && !!ADJ[lc(m[1])]; }],
    [rx('(?:más|menos) (\\p{L}+) como (?:yo|tú|él|ella|nosotros|mi|tu|su)'), '"More ... than" is "más ... que". Look again.', function (m) { return !!ADJ[lc(m[1])] && /s$/.test(m[1]) === false; }],
    [rx('más (\\p{L}+) de (?:yo|mí|ti|tú|ella|mi (?:' + FAMILY + '))'), '"More ... than" a person is "más ... que". Look again.', function (m) { return !!ADJ[lc(m[1])] && !NOUN[lc(m[1])]; }],
    [rx('conozco (\\p{L}+)'), 'For knowing how to do something Spanish uses "saber". Look again.', function (m) { return inf(m[1]); }], [/(?<!\p{L})[Ss]é a \p{Lu}\p{Ll}+/gu, 'For knowing a person Spanish uses "conocer". Look again.'],
    [rx('jug(?:ar|o|as|amos|aba|ué) (?:la|el|al) (?:guitarra|piano|violín)'), 'To play an instrument is "tocar". Look again.'], [rx('escuch(?:o|as|a|amos|an|ar|é|aba|ando) a (?:la )?(?:música|radio|canciones)'), '"Escuchar" takes no "a" before a thing. Look again.'],
    [rx('(?:la primera tiempo|el primer tiempo que)'), '"The first time" is "la primera vez". Look again.', function (m) { return /primera tiempo/i.test(m[0]); }],
    [rx('(?:uno|primero|tercero|bueno|malo|alguno|ninguno) (\\p{L}+)'), 'Before a masculine noun this word drops its -o. Look again.', function (m, text) { var n = NOUN[lc(m[1])]; return !!n && n.g === 'm' && n.n === 's' && !FORMS[lc(m[1])] && !ADJ[lc(m[1])] && !NONVERB[lc(m[1])] && !/(?:cada|el|lo|que|es|está|muy|los|la|no) $/i.test(text.slice(Math.max(0, m.index - 6), m.index)) && !/^\p{Lu}/u.test(m[1]); }],
    [rx('ciento (?:personas|pesos|años|días|kilómetros|metros|páginas|libros|dólares|estudiantes|veces)'), 'Before a noun "ciento" is "cien". Look again.'],
    [/(?:^|[.!?] )(?:Yo )?(?:[Ll]evanto|[Aa]cuesto|[Dd]espierto|[Dd]ucho) (?=a las|temprano|tarde)/g, 'Getting up and going to bed take "me" in Spanish. Look again.'],
    [rx('hay (?:los|las)(?! que)(?! de)'), 'After "hay" there is no "el" or "la". Look again.'],
    [rx('(?:esper(?:o|as|a|amos|an|ando|é|ar)) para (?:ti|mí|él|ella|usted|ustedes|ellos)'), '"Esperar" takes "a" before a person, not "para". Look again.'],
    [rx('(?:estudié|viví|trabajé|estuve|vivimos|estuvimos|trabajamos|vivió|trabajó|estudió|esperé|dormí) (?:\\p{L}+ ){0,3}?para (?:' + NUMW + '|muchos|muchas|varios) (?:años?|meses|mes|días?|semanas?|horas?)'), 'For how long something lasted, use "durante" or no preposition. Look again.'],
    [rx('mas (?:que|o menos|de (?:' + NUMW + '|lo)|\\p{L}+[oae]s? que)'), 'Does "mas" need an accent? Look again.'],
    [rx('(?:se|me|te|nos|lo|la|le|ya|no|nunca|siempre|él|ella|usted) a (\\p{L}+(?:ado|ido|ído|cho|sto|rto|eto))'), 'Is this "ha", from "haber"? Look again.', function (m) { var r = FORMS[lc(m[1])]; return !!r && r.some(function (x) { return x[0] === 'participio'; }) && !NOUN[lc(m[1])]; }],
    [rx('(?:han|habían|hayan|hubieran) sido (\\p{L}+)'), 'Does this form match what it describes (one or many)? Look again.', function (m) { var r = FORMS[lc(m[1])]; return !!r && r.some(function (x) { return x[0] === 'participio' && /s$/.test(x[1]); }) && !NOUN[lc(m[1])] && !/s$/.test(m[1]); }],
    [rx('fueron (\\p{L}+(?:ado|ido|ído|cho|rito|isto|erto|uelto))'), 'Does this form match what it describes (one or many)? Look again.', function (m) { var r = FORMS[lc(m[1])]; return !!r && r.some(function (x) { return x[0] === 'participio'; }) && !/^(?:lado|partido|marido|vestido|sentido|resultado|hecho|dicho|todo|puesto)$/.test(m[1]) && !/s$/.test(m[1]); }],
    [rx('(?:fue|ha sido|había sido|será) (\\p{L}+(?:ados|adas|idos|idas|chos|chas|tos|tas))'), 'Does this form match what it describes (one or many)? Look again.', function (m) { var r = FORMS[lc(m[1])]; return !!r && r.every(function (x) { return x[0] === 'participio'; }) && !NOUN[lc(m[1])] && !ADJ[lc(m[1])]; }],
    /* round 3: the mistakes a learner made in the unit tests, and the ones the lessons call wrong */
    [rx('(?:soy|eres|es|somos|tiene que ser) (?:(?:' + NUMW + ') y )?(?:' + NUMW + '|\\d+) años(?! de| sin| que| desde| en| y medio| ya| mayor| menor| más| menos| antes| después| atrás)'), 'Age takes "tener": tengo veinte años. Look again.'],
    [rx('(?:\\d+|' + NUMW + ') anos'), '"Anos" is another word: years are "años". Look again.'],
    [/(?<!\p{L})(?:soy|eres|es|somos|son) (?:un|una) (?:abogad[oa]|profesor|profesora|médic[oa]|doctor|doctora|enfermer[oa]|ingenier[oa]|estudiante|arquitect[oa]|periodista|mesero|mesera|contador|contadora|policía|cociner[oa]|secretari[oa]|vendedor|vendedora|peluquer[oa]|conductor|conductora|piloto|dentista|veterinari[oa]|psicólog[oa]|abogad[oa]s|carpinter[oa]|electricista|plomero|enfermera|farmaceuta|odontólog[oa]|economista|ingenier[oa]s)(?=[.,;!?]|$)/giu, 'A job after "ser" takes no "un" or "una": es abogado. Look again.'],
    [rx('(?<=(?:^|[.,;:!?¿¡]\\s*|(?<!\\p{L})(?:y|pero|que|porque|cuando|si|aunque) ))(?:mi|tu|su|la|nuestra) (?:casa|oficina|finca) (?:es|era) en(?! realidad| serio| verdad| parte| general| total| cierto modo)'), 'Where a thing is takes "estar" or "quedar": mi casa queda en... Look again.'],
    [rx('(?<=(?:^|[.,;:!?¿¡]\\s*|(?<!\\p{L})(?:y|pero|que|porque|cuando|si|aunque) ))(?:mi|tu|su|el|nuestro) (?:apartamento|hotel|banco|barrio|colegio|edificio|pueblo) (?:es|era) en(?! realidad| serio| verdad| parte| general| total| cierto modo)'), 'Where a thing is takes "estar" or "quedar": el hotel queda en... Look again.'],
    [/(?<!\p{L})(?:sé|sabes|sabe|sabemos|saben|no sé) (?:Lisboa|Roma|París|Madrid|Londres|Bogotá|Medellín|Cali|Cartagena|México|Lima|Quito|Buenos Aires|Colombia|España|Francia|Italia|Portugal|Irlanda|Canadá|Barcelona|Berlín|Nueva York|Cuba|Perú|Chile|Argentina|Ecuador|Venezuela|Panamá|Brasil|Alemania|Inglaterra|Japón|China|Estados Unidos|Miami|Santa Marta|Barranquilla|Pereira|Manizales|Bucaramanga|Cusco|Santiago|Caracas|La Habana|San Andrés)(?!\p{L})/gu, 'For knowing a place Spanish uses "conocer". Look again.'],
    [/(?<!\p{L})(?:conozco|conoces|conoce|conocemos|conocen|conocí|conoció) a (?:Lisboa|Roma|París|Madrid|Londres|Bogotá|Medellín|Cali|Cartagena|México|Lima|Quito|Buenos Aires|Colombia|España|Francia|Italia|Portugal|Irlanda|Canadá|Barcelona|Berlín|Nueva York|Cuba|Perú|Chile|Argentina|Ecuador|Venezuela|Panamá|Brasil|Alemania|Inglaterra|Japón|China|Estados Unidos|Miami|Santa Marta|Barranquilla|Pereira|Manizales|Bucaramanga|Cusco|Santiago|Caracas|La Habana|San Andrés)(?!\p{L})/giu, 'A place takes no "a" after "conocer": conozco Roma. Look again.'],
    [rx('tan (?:fotos|libros|amigos|amigas|hermanos|hermanas|años|cosas|personas|horas|días|problemas|zapatos|carros|plata|dinero|tiempo|trabajo|tareas|hambre|sed|frío|calor|suerte)'), 'Before a noun "as much" or "as many" is "tanto, tanta, tantos, tantas". Look again.'],
    [rx('(?:prefiero|quiero|me gusta más|me gusta) (?:mío|mía|míos|mías|tuyo|tuya|tuyos|tuyas|suyo|suya|suyos|suyas)'), '"Mine" as a thing takes the article: el mío, la mía. Look again.'],
    [rx('más bien que (?:yo|tú|él|ella|usted|nosotros|nosotras|ustedes|ellos|ellas|mí|ti|el|la|los|las|mi|tu|su|mis|tus|sus|antes|nadie|todos)'), '"Better than" is "mejor que". Look again.'],
    [/(?:^|[.!?¡] ?)¡?[Qq]ue (?:te|se|le) (?:mejoras|mejora)(?!\p{L})/gu, 'A wish with "que" takes the subjunctive: que te mejores. Look again.'],
    [rx('se (?:preocupas|preocupes|levantas|acuestas|quedas|vas|sientas|olvidas|equivocas|mejoras|cuidas|molestas)'), '"Se" goes with he, she, usted and they; with tú it is "te". Look again.'],
    [rx('(?:tengo|tienes|tiene|tenemos|tienen|tenía|tenías) muy (?:frío|calor|hambre|sed|sueño|miedo|prisa|suerte|razón)'), 'With tener these are nouns: mucho frío, mucha hambre. Look again.'],
    [rx('(?:felicitaciones|felicidades) para (?:tu|su|el|la|tus|sus) (?:nuevo |nueva )?(?:ascenso|cumpleaños|grado|graduación|matrimonio|boda|bebé|trabajo|premio|logro|aniversario|embarazo|nacimiento|casa|apartamento|éxito|triunfo|nombramiento|cargo|puesto|examen|resultado|resultados)'), 'Congratulations "on" something is "por". Look again.'],
    [/(?<!\p{L})(?:don|doña) (?:Gómez|Ruiz|Torres|Pérez|López|García|Rodríguez|Martínez|Díaz|Restrepo|Quintero|Rojas|Castro|Herrera|Jiménez|Moreno|Vargas)(?![\p{L} ]*\p{Lu})/gu, '"Don" and "doña" go with the first name: don Hernando, señor López. Look again.'],
    [/(?:^|[.!?¿¡] ?)(?:Mi|Tu|Su|La|El|Nuestra|Nuestro) (?:apartamento|casa|cuarto|edificio|barrio|ciudad|oficina|finca) hay(?!\p{L})/gu, 'Whose it is, and what it has, takes "tener": mi apartamento tiene... Look again.'],
    [/¿\s*(?:Cuyo|Cuya|Cuyos|Cuyas)(?!\p{L})/gu, '"Whose?" as a question is "¿De quién?". Look again.'],
    [rx('(?:es|está|son|están|era|eran|estaba|estaban|fue|fueron|parece|parecía|queda|quedan|quedaba|me pareció|se ve|se veía|me parece) mucho (?:popular|grande|bonito|bonita|caro|cara|barato|barata|lejos|difícil|fácil|importante|interesante|tarde|temprano|cansado|cansada|alto|alta|pequeño|pequeña)'), 'Before an adjective "very" is "muy". Look again.'],
    [/¿\s*[Cc]ómo (?:mucho|mucha|muchos|muchas)(?!\p{L})/gu, '"How much" and "how many" are "cuánto, cuánta, cuántos, cuántas". Look again.'],
    [rx('(?:azules|verdes|negros|negras|cafés|grises|rojos|rojas|blancos|blancas|amarillos|amarillas) (?:ojos|camisas|zapatos|carros|casas|paredes|flores|puertas|pantalones|medias)'), 'In Spanish the colour goes after the noun: ojos azules. Look again.'],
    [rx('muy (?:enorme|enormes|fantástico|fantástica|delicioso|deliciosa|increíble|horrible|maravilloso|maravillosa|excelente|perfecto|perfecta|gigantesco|diminuto|espectacular|precioso|preciosa)'), 'This word is already very strong: it takes no "muy". Look again.'],
    [rx('más mal(?! que (?:nunca|bien|mal))'), '"Worse" is "peor". Look again.'],
    [rx('(?:la|el|mi|tu|su|esa|ese|esta|este) (?:playa|casa|tienda|oficina|finca|ciudad|estación|terminal|parque|banco|hotel|colegio|universidad|droguería|farmacia|plaza|iglesia|aeropuerto|museo|restaurante|apartamento|barrio|pueblo|gimnasio|supermercado|hospital|clínica|panadería|mercado|centro|cine|teatro|biblioteca|escuela|trabajo|edificio|montaña|lago|río|mar|piscina) (?:es|era) (?:más |muy |un poco |bastante |demasiado )?(?:lejos|cerca)(?! de que)'), 'Where a place is takes "estar" or "quedar": queda lejos. Look again.', function (m, text) { return !/(?:es|era) (?:más |muy )?(?:lejos|cerca) (?:de lo que|para)/i.test(text.slice(m.index, m.index + m[0].length + 12)); }],
    [rx('(?:me|te|le|nos|les) (?:gusta|encanta|interesa|fascina|duele|molesta) (?:mucho |más |muchísimo |tanto )?(?:los|las|mis|tus|sus|estos|estas|esos|esas)(?! (?:lunes|martes|miércoles|jueves|viernes|sábados|domingos|fines|días|mañanas|tardes|noches|veranos|diciembres)(?!\\p{L}))'), 'The verb agrees with what is liked or hurts: me gustan los perros. Look again.'],
    [rx('(?:es|soy|eres|somos|son|era|eran|fue|está|están|parece|me parece) más (?:alt|baj|grand|pequeñ|viej|joven|jóvenes|mayor|menor|inteligent|rápid|lent|car|barat|bonit|fe|fuert|gord|flac|simpátic|juicios|trabajador)\\p{L}* de (?:yo|tú|él|ella|usted|nosotros|nosotras|ustedes|ellos|ellas|mí|ti|mi|tu|su|mis|tus|sus)(?! (?:vida|familia|clase|grupo|curso|barrio|casa|equipo|edad)(?!\\p{L}))'), 'Comparing two things takes "que": más alta que su hermano. Look again.'],
    [rx('(?<!(?:para|de|del|a|al|con|en|por|sin|desde|hasta|sobre|y) )(?:la|una|mi|tu|su) (?:reunión|fiesta|cita|boda|conferencia|celebración|ceremonia) (?:está|estaba|estará|va a estar) en (?:la|el|mi|tu|su|casa|un|una)(?!\\p{L})(?! (?:mejor|pleno|plena|punto|apogeo|agenda)(?!\\p{L}))'), 'Where an event takes place takes "ser": la reunión es en la oficina. Look again.'],
    [rx('(?:me|te|nos|le|les) se'), 'The order is "se me", "se te", "se le": se me ocurrió. Look again.'],
    [rx('insist(?:ió|o|e|en|imos|ieron|ía|í) para que'), '"Insistir" goes with "en que". Look again.'],
    [rx('(?:vino|viene|venía|vienen) en mente'), 'Spanish says "venir a la mente". Look again.'],
  ];
  function stock(text, T, add) {
    RULES.forEach(function (r) {
      var m; r[0].lastIndex = 0;
      while ((m = r[0].exec(text))) { if (!m[0].length) { r[0].lastIndex++; continue; } if (!r[2] || r[2](m, text)) { var b = m.index + (/^\s*/.exec(m[0])[0].length); add(b, m.index + m[0].replace(/\s+$/, '').length, r[1]); } r[0].lastIndex = m.index + Math.max(1, m[0].indexOf(' ') > 0 ? m[0].indexOf(' ') : m[0].length); }
    });
    T.forEach(function (t, i) {
      var w = t.lw, n1 = T[i + 1], p1 = T[i - 1], j, v;
      var opens = !p1 || !t.adj || /^(?:y|pero|porque|entonces|o)$/.test(p1.lw);
      function after(k, names) { var n = 0; while (T[k] && T[k].adj && n < 4 && (CLITIC[T[k].lw] || ADVSKIP[T[k].lw] || pronounGroup(T[k].lw, T[k].w) || names && isName(T[k]))) { k++; n++; } return T[k] && T[k].adj && !isName(T[k]) ? T[k] : null; }
      /* si tendría, si tendré, si tenga */
      if (w === 'si' && opens && n1) {
        v = after(i + 1, true);
        if (v && only(v.lw, ['condicional']) && !(p1 && !t.start && clauseHas(T, i, text, /^(?:dime|dígame|dudar|dudo|dudaba|preguntó|preguntaba|pregunté|pregunto|preguntar|saber|sé|sabe|sabía|sabíamos|ver|decir|decidir|pensar|pensé|pensaba|o)$/)) && !(p1 && (p1.lw === 'o' || p1.lw === 'y' && !p1.start))) add(t.s, v.e, 'After "si" (if) Spanish does not use the would form: si tuviera. Look again.');
        else if (v && only(v.lw, ['futuro'])) add(t.s, v.e, 'After "si" (if) Spanish uses the present for the future. Look again.');
        else if (v && only(v.lw, ['presubj', 'imperativo', 'impneg']) && FORMS[v.lw].some(function (x) { return x[0] === 'presubj'; }) && !(p1 && p1.lw === 'como')) add(t.s, v.e, 'After "si" (if) the present subjunctive is not used. Look again.');
      }
      if (w === 'si' && p1 && t.adj && p1.lw === 'como') { v = after(i + 1, true); if (v && only(v.lw, ['presente', 'futuro', 'preterito', 'imperativo']) && !/^(?:nada|dijéramos)$/.test(v.lw)) add(t.s, v.e, 'After "como si" comes the past subjunctive. Look again.'); }
      /* cuando llegaré, hasta que vendrá */
      j = w === 'cuando' && (!p1 || t.adj || !/,/.test(text.slice(p1.e, t.s))) ? i + 1 : (w === 'hasta' && n1 && n1.lw === 'que') || (w === 'cuanto' && p1 && p1.lw === 'en') ? (w === 'hasta' ? i + 2 : i + 1) : -1;
      if (j > 0) { v = after(j, true); if (v && only(v.lw, ['futuro'])) add(v.s, v.e, 'After "' + t.w + '" a future event takes the subjunctive. Look again.'); }
      /* la gente están */
      if (w === 'gente' && n1 && n1.adj && p1 && /^(?:la|esta|esa|mucha|toda|poca|otra|tanta)$/.test(p1.lw)) { v = after(i + 1); if (v && !(T[i - 2] && T[i - 1].adj && /^(?:de|que)$/.test(T[i - 2].lw)) && (person(v.lw, ['ellos', 'ustedes']) && !FORMS[v.lw].some(function (x) { return SUBJ[x[0]]; }) || v.lw === 'están')) add(t.s, v.e, '"Gente" is one group: the verb is singular. Look again.'); else if (v && /^(?:está|es|estaba|era)$/.test(v.lw)) { var ad = T[v.i + 1]; if (ad && /^(?:muy|tan|bastante)$/.test(ad.lw)) ad = T[v.i + 2]; if (ad && ADJ[ad.lw] && ADJ[ad.lw].n === 'p' && !NOUN[ad.lw]) add(ad.s, ad.e, '"Gente" is feminine and singular. Does "' + ad.w + '" match it? Look again.'); } }
      /* la casa es blanco */
      if (NOUN[w] && p1 && t.adj && /^(?:el|la|los|las|mi|mis|tu|tus|su|sus|esta|este|estos|estas|nuestra|nuestro)$/.test(p1.lw) && n1 && n1.adj && /^(?:es|son|está|están|era|eran|estaba|estaban)$/.test(n1.lw) && !P_COLL[w] && !P_TIME[w] && !NOUN[w].person && opensNP(T, i - 1, text)) {
        var a = T[i + 2]; if (a && a.adj && /^(?:muy|tan|bastante|demasiado)$/.test(a.lw)) a = T[i + 3];
        var A = a && a.adj && (ADJ[a.lw] || partOf(a.lw)), N = NOUN[w]; if (A && !NOUN[a.lw] && (!FORMS[a.lw] || partOf(a.lw)) && !P_ADVADJ[a.lw] && !/^(?:blanco|azul|verde|rojo|gris|negro|amarillo)$/.test(a.lw + (T[a.i + 1] && T[a.i + 1].adj && SHADE.test(T[a.i + 1].lw) ? '' : '#')) && !isName(a) && a.lw !== 'pasado' && !(T[a.i + 1] && T[a.i + 1].adj && /^(?:que|de|para)$/.test(T[a.i + 1].lw) && !N.g) && ((N.g && A.g && N.g !== A.g) || (N.n && A.n && N.n !== A.n)) && !P_NOEL[w]) add(a.s, a.e, 'Does "' + a.w + '" match "' + t.w + '"? Look again.');
      }
      /* mis amigos vive */
      if (NOUN[w] && p1 && t.adj && opensNP(T, i - 1, text) && n1 && n1.adj && !P_TIME[w] && !P_COLL[w]) {
        v = after(i + 1);
        if (v && /^(?:mis|tus|sus|los|las|nuestros|nuestras)$/.test(p1.lw) && pluralNoun(w) && person(v.lw, ['él/ella', 'usted']) && !/^(?:lo|la|los|las)$/.test(T[v.i - 1].lw) && FORMS[v.lw].every(function (x) { return /^(?:presente|preterito|imperfecto|imperativo)$/.test(x[0]); })) add(p1.s, v.e, 'More than one: does the verb "' + v.w + '" go with it? Look again.');
        else if (v && /^(?:mi|tu|su)$/.test(p1.lw) && NOUN[w].n === 's' && person(v.lw, ['ellos', 'ustedes']) && FORMS[v.lw].every(function (x) { return /^(?:presente|preterito|imperfecto)$/.test(x[0]); })) add(p1.s, v.e, 'One person or thing: does the verb "' + v.w + '" go with it? Look again.');
      }
      /* Ana y Luis trabaja */
      if ((w === 'y' || w === 'e') && p1 && n1 && t.adj && n1.adj && p1.cap && n1.cap && (p1.start || isName(p1)) && (!T[i - 2] || p1.start)) { v = after(i + 2); if (v && person(v.lw, ['él/ella', 'usted', 'yo', 'tú'])) add(v.s, v.e, 'Two people: is the verb plural? Look again.'); }
      /* tengo nada: no is missing */
      if (/^(?:nada|nadie|ningún|ninguno|ninguna)$/.test(w) && p1 && t.adj) {
        var q = /^(?:a|en|con)$/.test(p1.lw) && w !== 'nada' ? T[i - 2] : p1;
        if (q && FORMS[q.lw] && !NOUN[q.lw] && !ADJ[q.lw] && !NONVERB[q.lw] && FORMS[q.lw].every(function (x) { return /^(?:presente|preterito|imperfecto|futuro)$/.test(x[0]); }) && !sentenceNeg(T, i, text) && !(n1 && n1.adj && /^(?:menos|más)$/.test(n1.lw)) && !opensFrag(q)) add(q.s, t.e, 'With "' + t.w + '" after it, the verb takes "no". Look again.');
      }
      /* mucho interesante */
      if (w === 'mucho' && n1 && n1.adj && ADJ[n1.lw] && !NOUN[n1.lw] && !FORMS[n1.lw] && !/^(?:mejor|peor|mayor|menor)$/.test(n1.lw) && ADJ[n1.lw].n === 's' && p1 && /^(?:es|está|son|soy|estoy|era|estaba|fue|eres|estás)$/.test(p1.lw)) add(t.s, n1.e, 'Before an adjective it is "muy". Look again.');
    });
  }
  function opensNP(T, k, text) { var p = T[k - 1]; return !p || (!T[k].adj && /[.!?\n]/.test(text.slice(p.e, T[k].s))); }
  function opensFrag(q) { return q.start && q.i === 0 && !q.cap; }
  function partOf(w) { var r = FORMS[w]; if (!r || !r.every(function (x) { return x[0] === 'participio'; })) return null; return { g: r[0][1][0], n: r[0][1][1] }; }
  function sentenceNeg(T, i, text) { for (var k = i - 1; k >= 0; k--) { if (/[.!?\n;]/.test(text.slice(T[k].e, T[k + 1].s))) return false; if (/^(?:no|nunca|nadie|nada|sin|tampoco|jamás|ni|apenas|ningún|ninguna|ninguno|casi|antes|prohibid[oa]|más|menos|como|que)$/.test(T[k].lw)) return true; } return false; }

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
    if (lw === 'que' && T[i - 2] && T[i - 2].lw === 'yo') return false;      // yo que tú no lo haría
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
