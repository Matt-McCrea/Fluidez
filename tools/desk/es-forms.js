'use strict';
// Machine rules for a written-out accepted answer: what brackets that multiply choices let in (mood, agreement, a pronoun put twice).
// check(sentence, P) with P = window.EsProof (built). Used by tools/test-es-forms.js on every form of every Spanish pattern.
const SUBJ = { presubj: 1, impsubj: 1 }, CL = /^(?:me|te|se|nos|lo|la|le|los|las|les)$/;
const fold = s => s.normalize('NFD').replace(/[̀́]/g, '').normalize('NFC');
let F, NOUN, ADJ;
const rd = w => F[w] || [];
const has = (w, t) => rd(w).some(r => r[0] === t);
const finite = w => rd(w).some(r => !/^(?:gerundio|participio)$/.test(r[0]));
const subj = w => rd(w).some(r => SUBJ[r[0]] || r[0] === 'imperativo' && r[1] !== 'tú' || r[0] === 'impneg') && !rd(w).some(r => !SUBJ[r[0]] && !/^(?:imperativo|impneg|gerundio|participio)$/.test(r[0]));
const ind = w => finite(w) && !rd(w).some(r => SUBJ[r[0]]) && rd(w).some(r => /^(?:presente|preterito|imperfecto|futuro|condicional)$/.test(r[0]));
const isInf = w => /(?:[aei]r|ír|[aeií]r(?:me|te|se|nos|lo|la|le|los|las|les)|[áéí]r(?:me|te|se|nos)(?:lo|la|le|los|las|les))$/.test(w) && !/^(?:ayer|mujer|lugar|par|hogar|azúcar|mar|bar|militar|familiar|particular|popular|escolar|similar|regular|taller|alquiler|poder|deber|placer|celular|ejemplar|auxiliar|altar|collar|dólar|carácter|amanecer|atardecer|anochecer|parecer|ser|haber|lunar|solar|polar|circular|espectacular|titular|peculiar|vulgar|singular|radar|nuclear|cáncer|líder|pesar|bienestar|malestar|paladar|billar|estándar|elixir|porvenir|menester|alfiler|ayer|oler|crear|césar|hangar|cualquier|star|por)$/.test(w);
const enclitic = w => { const m = /^(.*?(?:[aeiáéí]r|[áéí]ndo|ando|iendo|yendo))((?:me|te|se|nos)?(?:lo|la|le|los|las|les)?)$/.exec(w); return m && m[2] ? (m[2].match(/nos|los|las|les|me|te|se|lo|la|le/g) || []) : []; };
const NAMES = /^[A-ZÁÉÍÓÚÑ]/;
// what takes the subjunctive after que (and the indicative after que is wrong)
const WANT = /(?:quier[oeas]+n?|queremos|quería[ns]?|quise|quisiera[ns]?|prefier[oeas]+n?|preferimos|prefería[ns]?|preferiría[ns]?|esper[oae]s?|esperamos|esperan|esperaba|ojalá|necesit[oae]s?|necesitamos|necesitan|pid[oe]s?|pidió|pedí|exij[oa]|exigió|recomiend[oa]|recomendó|aconsej[oa]|aconsejó|prohíbe|prohibió|me (?:encanta|gusta|molesta|alegra|duele|sorprende|extraña|preocupa|irrita|importa|fascina|choca|apena|conviene|indigna|asombra|enfurece|fastidia|impresiona|entristece)(?:ría)?|te (?:importa|molesta)(?:ría)?|(?:me|te|le|nos|les) da (?:mucha |tanta )?(?:tristeza|pena|rabia|miedo|lástima|pesar|alegría|gusto|vergüenza|risa|igual|lo mismo|pereza|ira|pánico|terror)|hace falta|hacía falta|hará falta|para|sin|con tal de|antes de|a fin de|a menos|a no ser|en caso de|más vale|no hay (?:nadie|nada)|no conozco a nadie|dudo|niego|no creo|no pienso|no (?:me|te) parece|no es que|no es cierto|no es verdad|puede|puede ser|el hecho de|tengo miedo de|tiene miedo de|tengo ganas de|estoy hart[oa] de|basta con|de ahí)/;
const VALUE = /(?:importante|necesario|imposible|posible|probable|improbable|una lástima|una pena|lógico|normal|raro|extraño|increíble|preferible|conveniente|injusto|justo|bueno|malo|mejor|terrible|maravilloso|una vergüenza|natural|fundamental|esencial|imprescindible|indispensable|bien|mal|fatal|una suerte|curioso|urgente|absurdo|ridículo|triste|horrible|inaceptable|intolerable|inadmisible|una locura|una tontería|un milagro|difícil|fácil)/;
const B = '(?<!\\p{L})', E_ = '(?!\\p{L})';
const reWant = new RegExp(B + '(' + WANT.source + ') que ((?:\\p{L}+ ){0,4}?)(\\p{L}+)', 'iu');
const reVal = new RegExp(B + '((?:es|fue|era|sería|será|parece|parecía|pareció|parecería|está|estaba|estuvo) (?:muy |más |poco |bastante |totalmente |absolutamente )?' + VALUE.source + ') que ((?:\\p{L}+ ){0,4}?)(\\p{L}+)', 'iu');
function firstVerb(rest) { // the first finite verb of a clause that begins here; null when it is not sure
  const ws = rest.split(/(?=[,.;:!?…])|\s+/).filter(Boolean);
  for (let i = 0; i < ws.length && i < 6; i++) {
    const raw = ws[i]; if (/^[,.;:!?…]/.test(raw)) return null; const w = raw.toLowerCase(); if (CL.test(w) || /^no$/.test(w)) continue;
    const prev = i ? ws[i - 1].toLowerCase() : ''; const det = /^(?:el|un|una|este|esta|ese|esa|mi|tu|su|mis|tus|sus|estos|estas|esos|esas|unos|unas|al|del|de|a|en|con|por|para|muy|tan|más|cada|todo|toda|todos|todas|otro|otra|mucho|mucha|poco|poca|sin|nuestro|nuestra)$/;
    if (/^(?:que|si|cuando|donde|quien|como|porque|nadie|nada|alguien)$/.test(w) && w.length < 7 && !/^nad/.test(w)) return null;
    if (NAMES.test(raw) || /^(?:la|los|las|el)$/.test(prev)) continue;
    if (finite(w) && !det.test(prev) && !(/^(?:la|los|las)$/.test(prev) && NOUN[w]) && !(NOUN[w] && !rd(w).some(r => SUBJ[r[0]] )&& i > 0 && !CL.test(prev) && prev !== 'no') && !/^(?:para|sobre|como|entre|bajo|nada|uno|una|todo|contra|sino|fuera)$/.test(w)) return w;
  }
  return null;
}
function check(s) {
  const out = [], bad = m => out.push(m); if (!F) { const P = window.EsProof; P.build(); F = P._.FORMS; NOUN = P._.NOUN; ADJ = P._.ADJ; }
  const t = ' ' + s.toLowerCase() + ' '; let m;
  const re = (x, msg, f) => { const r = new RegExp(B + '(?:' + x + ')' + E_, 'giu'); let k; while ((k = r.exec(s))) if (!f || f(k)) { bad(msg + ': ' + k[0]); break; } };
  // clauses
  s.split(/(?<=[.!?;])\s+/).forEach(sent => {
    for (const [r, what] of [[reWant, 'subjunctive'], [reVal, 'subjunctive']]) {
      const g = new RegExp(r.source, 'giu'); let k;
      while ((k = g.exec(sent))) {
        const head = k[1].toLowerCase(), at = k.index + k[0].indexOf(' que ', k[1].length - 1) + 5, before = sent.slice(0, k.index).toLowerCase();
        if (/^puede$/.test(head) && !/(?:^|[,¿¡.;:]|pero|y|no) ?$/.test(before)) continue;
        if (/^(?:me (?:encanta|gusta))$/.test(head) && /(?:lo|algo|cosas?|el|la|los|las|música|personas?|gente) *$/.test(before)) continue;
        if (/^para$/.test(head) && /(?:como|mañana|lo) *$/.test(before)) continue;
        if (/^(?:dudo|niego)/.test(head) && /no *$/.test(before) || /^no /.test(head) && /¿/.test(before + sent.slice(0, 1))) continue;
        if (/^esper/.test(head) && /(?:lo|más|me) *$/.test(before)) continue;
        const v = firstVerb(sent.slice(at)); if (v && ind(v) && !/^(?:qué)$/.test(v)) {
          // espero que + future is right; no me gusta que...; niego/dudo take the subjunctive
          if (/^esper/.test(head) && has(v, 'futuro')) continue;
          bad('indicative after "' + head + ' que": ' + v);
        }
        // sequence: a wish now takes the present subjunctive
        if (/^(?:quiero|prefiero|prefieres|prefiere|quieres|quiere|necesito|me gusta|te importa|hace falta)$/.test(head) && v && has(v, 'impsubj') && !/(?:ría|ra)$/.test(head)) bad('past subjunctive after "' + head + ' que": ' + v);
        if (/^(?:preferiría[ns]?)$/.test(head) && v && subj(v) && has(v, 'presubj') && !has(v, 'impsubj')) bad('present subjunctive after "' + head + ' que": ' + v);
      }
    }
    // adverbs and conjunctions with the indicative
    const g2 = new RegExp(B + '(a lo mejor|igual|depende de si|como si|porque|ya que|puesto que|dado que|claro que|seguro que|está claro que|es cierto que|es verdad que|es evidente que|es obvio que|creo que|pienso que|me parece que|sé que|resulta que|dicen que|pienso que|se nota que|se ve que|me he dado cuenta de que|me di cuenta de que|menos mal que)' + E_ + ' ?', 'giu'); let k;
    while ((k = g2.exec(sent))) {
      const h = k[1].toLowerCase(); if (/(?:^|[^\p{L}])no .*$/iu.test(sent.slice(0, k.index)) && /^(?:porque|claro que|seguro que|está claro que|es cierto que|es verdad que)$/.test(h) || h === 'como si' && /^nada/.test(sent.slice(k.index + k[0].length))) continue;
      if (h === 'igual' || /(?:no|ni) (?:\p{L}+ )?$/iu.test(sent.slice(0, k.index)) || /¿/.test(sent) && /que$/.test(h)) continue;
      const v = firstVerb(sent.slice(k.index + k[0].length)); if (!v) continue;
      if (h === 'como si') { if (ind(v)) bad('indicative after "como si": ' + v); continue; }
      if (subj(v) && !(has(v, 'impsubj') && /^(?:a lo mejor)$/.test(h) === false && /^(?:porque)$/.test(h))) if (!/^(?:quisiera|pudiera|debiera|hubiera|hubieras|hubieran|hubiéramos)$/.test(v)) bad('subjunctive after "' + h + '": ' + v);
    }
  });
  // finite verb after a preposition or after tener que, hay que; participle and infinitive
  re('(?:teng|tien|ten|tuv|tendr|hay|había|habrá)\\p{L}* que (?:(?:me|te|se|nos|lo|la|le|los|las|les) )*(\\p{L}+)', 'tener que, hay que and no infinitive', k => { const w = k[1].toLowerCase(); return /^(?:tengo|tienes|tiene|tenemos|tienen|tenía|tenías|tenían|teníamos|tuve|tuviste|tuvo|tuvimos|tuvieron|tendré|tendrás|tendrá|tendremos|tendrán|tendría|tendrías|tendrían|hay|había|habrá)$/i.test(k[0].split(' ')[0]) && finite(w) && !isInf(w) && !NOUN[w] && !/^(?:ver|ser|ir|que|nos|me)$/.test(w) && k[0].split(' ').length >= 3 && !/^(?:tiene|tienen|tengo|había|hay) que(?: se| le| me| te)? (?:es|no)/i.test(k[0]); });
  re('(?:(?:pued|pod|pud|podr|deb|suel|sol|quier|quer|quis)\\p{L}*) haber (\\p{L}+)', 'haber and no participle', k => !has(k[1].toLowerCase(), 'participio') && !/^(?:sido|\p{L}+(?:ado|ido|to|cho|so))$/u.test(k[1]) && /r$/.test(k[1]));
  re('(?:he|has|ha|hemos|han|había|habías|habíamos|habían|haya|hayas|hayamos|hayan|hubiera|hubieras|hubieran|hubiéramos|habría|habrías|habrían|habríamos|habré|habrá|habrás|habrán|habremos|haber|habiendo) (?:podido|debido|querido|sabido|tenido que) (\\p{L}+)', 'infinitive missing', k => has(k[1].toLowerCase(), 'participio') && !ADJ[k[1].toLowerCase() + 'x'] && !NOUN[k[1].toLowerCase()]);
  re('(?:puedo|puedes|puede|podemos|pueden|podía|podías|podían|podría|podrías|podrían|pudo|pude|debo|debes|debe|deben|debería|deberías|deberían|quiero|quieres|quiere|suele|voy a|vas a|va a|vamos a|van a|iba a|tienes que|tengo que|tiene que) (?:no )?(\\p{L}+)', 'no infinitive', k => { const w = k[1].toLowerCase(); return (finite(w) || has(w, 'participio')) && !isInf(w) && !NOUN[w] && !ADJ[w] && !/^(?:que|me|nos|para|como|una?|si|todo|nada|este|esta|ese|algo|sobre|entre|más|ser|ir|ver|o|y|a)$/.test(w) && !rd(w).every(r => r[0] === 'participio'); });
  // pronoun put twice
  const ws = s.replace(/[¿¡"«»]/g, ' ').toLowerCase().split(/\s+/).filter(Boolean);
  for (let i = 0; i < ws.length; i++) {
    const c0 = ws[i]; if (!/^(?:me|te|se|nos|lo|le|les|la|los|las)$/.test(c0)) continue;
    let j = i + 1; while (j < ws.length && CL.test(ws[j])) j++; if (!finite(ws[j] || '') || (/^(?:la|los|las)$/.test(c0) && NOUN[ws[j]])) continue;
    const cl = ws.slice(i, j), v0 = ws[j]; let n = j + 1, modal = rd(v0).some(r => /^(?:poder|deber|querer|ir|tener|soler|acabar|empezar|volver|estar|seguir|haber|comenzar|terminar|irse)$/.test(r[2])); if (!modal) { i = j - 1; continue; }
    const link = []; while (n < ws.length && n < j + 5) { const w = ws[n]; if (/[,.;:]$/.test(ws[n - 1])) break; if (isInf(w.replace(/[.,;:!?…]+$/, '')) || /(?:ndo|[aá]ndo\p{L}*|[ié]ndo\p{L}*)$/u.test(w)) { const en = enclitic(w.replace(/[.,;:!?…]+$/, '')); en.forEach(x => { if (cl.indexOf(x) >= 0 && x !== 'le' || (x === 'se' && cl.length > 1 && cl[0] === 'se')) bad('pronoun twice: ' + ws.slice(i, n + 1).join(' ')); }); if (!/^(?:poder|deber|tener|ir|estar|haber|volver)$/.test(w)) break; } else if (!/^(?:que|a|de|haber|no|ya|podido|debido|querido|tenido|empezado|terminado|vuelto)$/u.test(w)) break; n++; }
    i = j - 1;
  }
  // you: tú and usted in one sentence
  const tuV = ws.filter(w => { const x = w.replace(/[.,;:!?…]+$/, ''); return rd(x).length && rd(x).every(r => r[1] === 'tú' && r[0] !== 'imperativo') && !NOUN[x] && !ADJ[x]; });
  if (/(?<!\p{L})usted(?!\p{L})/iu.test(s) && tuV.length) bad('usted and tú: ' + tuV[0]);
  const fo = ws.filter(w => { const x = w.replace(/[.,;:!?…]+$/, ''); return rd(x).length && rd(x).every(r => r[1] === 'usted') && /(?:se|le|me|lo|la|nos)$/.test(x); });
  if (fo.length && tuV.length && !/["«:]/.test(s)) bad('tú and usted: ' + fo[0] + ', ' + tuV[0]);
  // comparisons
  re('(?:más|menos) (?!de |que |bien |o |cuando |nada |a |en |por |tarde )\\p{L}+ como (?:un|una|el|la)', 'más ... como');
  re('tan \\p{L}+ que (?:un|una) (?!\\p{L}+ (?:me|te|se|no|le|lo))\\p{L}+[.!?]?$', 'tan ... que un');
  re('(?:la mayor parte|la mayoría|una parte|gran parte|buena parte) (?:lo que|los (?!que)\\p{L}+s|las (?!que)\\p{L}+s)', 'de missing');
  re('casi todo de lo', 'de too many'); re('qué tan \\p{L}+ que', 'qué tan ... que'); re('lo (?:cansad|pálid|content|nervios|bonit|car|difíci|fáci)\\p{L}+ (?:estab|está|er|es)\\p{L}*', 'lo ... que missing');
  re('más antes(?! de)|más después(?! de)|más mejor|más peor|más mayor', 'doubled comparison', k => !/más mayor/.test(k[0]) || true);
  re('(?:son|es|eran|somos|eres|soy) de (?:brasileñ|colombian|mexican|ingles|español|frances|argentin|canadiens|chilen|peruan|irlandes)[oae]s?', 'de and a nationality'); re('(?:don|doña) (?:Gómez|Ruiz|Torres|Pérez|López|García|Rodríguez|Martínez|Díaz|Restrepo|Quintero)(?! \\p{Lu})', 'don and a surname');
  re('(?:quién es|quién está) (?:ellos|ellas|ustedes|nosotros|esos|esas|los|las)', 'number'); re('quiénes (?:es|está)', 'number'); re('quiénes son (?:él|ella|esa gente|ese|esa|usted)', 'number');
  // number: los buses te lleva
  if ((m = /(?:^|[.!?;] |que |porque |y )(?:los|las|estos|estas|esos|esas|mis|tus|sus|nuestros|nuestras|(?:los |las )?(?:dos|tres|cuatro|cinco))(?: (?:dos|tres|cuatro|otros|otras))? (\p{L}+s)( \p{L}+s)? (?:no )?((?:me|te|se|nos|lo|la|le|los|las|les) )*(\p{L}+)(?!\p{L})/iu.exec(s))) { const v = m[4].toLowerCase(), n = m[1].toLowerCase(), o = rd(v).filter(r => !/^(?:gerundio|participio|imperativo|impneg)$/.test(r[0])); if (NOUN[n] && o.length && o.every(r => /^(?:él\/ella|yo|yo\/él)$/.test(r[1])) && !NOUN[v] && !ADJ[v] && !/^(?:hay|para|como|entre|sobre|cerca|fuera|hace|había)$/.test(v) && !/^(?:que|como)/.test(n) && !/^(?:días|semanas|años|meses|horas|veces|noches|tardes|mañanas|minutos|lunes|martes|jueves|viernes|sábados|domingos|fines)$/.test(n) && !/^(?:la|lo|los|las)$/.test((m[2] || '').trim()) && !/^(?:la|lo|los|las)$/.test((m[3] || '').trim()) && !o.some(r => r[1] === 'yo')) { const pre = s.slice(0, m.index); if (!/(?:me|te|le|nos|les)$/.test((m[3] || '').trim()) || !/^(?:gusta|encanta|duele|da|importa)$/.test(v)) bad('number: ' + m[0].trim()); } }
  // predicate adjective and its subject
  const q = /(?:^|[.!?;,] |¿|¡|que |porque |y |pero |cuando |si )(?:(?:el|la|los|las|un|una|este|esta|ese|esa|estos|estas|esos|esas|mi|tu|su|mis|tus|sus|nuestro|nuestra|nuestros|nuestras|aquel|aquella|tanto|tanta)) (\p{L}+)(?: de \p{L}+)? (?:(?:ya|no|siempre|hoy|ayer|todavía|le|me|te|se|nos|nunca) )*(es|son|está|están|era|eran|estaba|estaban|fue|fueron|estuvo|estuvieron|sea|sean|quedó|quedaron|salió|salieron|puso|pusieron|parece|parecen|resultó|resultaron|sale|salen|queda|quedan|será|serán|sería|serían|esté|estén|fuera|fueran|anda|sigue|siguen)(?: (?:muy|más|tan|bastante|demasiado|un poco|algo|casi|totalmente|realmente|siempre|ya|menos))? (\p{L}+)(?!\p{L})/giu;
  while ((m = q.exec(s))) { const n = m[1].toLowerCase(), a = m[3].toLowerCase(), N = NOUN[n], A = ADJ[a] || (rd(a).length && rd(a).every(r => r[0] === 'participio') ? { g: /^.s|/.test(rd(a)[0][1]) && rd(a)[0][1][0], n: rd(a)[0][1][1] } : null), v = m[2].toLowerCase(); if (!N || !A || /^ (?:y|claro|oscuro|gente|persona|personas|amig)/.test(s.slice(m.index + m[0].length)) || n === 'azúcar' || (NOUN[a] && !ADJ[a]) || /^(?:mejor|peor|bien|mal|mucho|poco|todo|nada|algo|junto|seguro|claro|temprano|cerca|barato|caro|cierto|medio|igual)$/.test(a) || s.slice(m.index + m[0].length).match(/^ (?:que|lo que|por|a \p{L}+ (?:la|el|los|las))/u) && false) continue;
    const g = N.g, num = /s$/.test(n) && N.n !== 's' ? 'p' : 's'; if (g && A.g && g !== A.g && !N.person) bad('gender: ' + m[0].trim()); else if (A.n && num !== A.n && !/^(?:país|mes|bus|interés|gas|lunes|martes|miércoles|jueves|viernes|crisis|análisis|tesis|virus|autobús|cumpleaños)$/.test(n) && !/ente$/.test(n)) bad('number: ' + m[0].trim());
    const pl = /^(?:son|están|eran|estaban|fueron|estuvieron|sean|quedaron|salieron|pusieron|parecen|resultaron|salen|quedan|serán|serían|estén|fueran|siguen)$/.test(v); if (N.n !== null && pl !== (num === 'p') && !/^(?:gente)$/.test(n) && !/ y /.test(m[0])) bad('number: ' + m[0].trim()); }
  if ((m = /(?<!\p{L})(la jefa|la señora|mi mamá|mi hermana|mi abuela|mi tía|ella|la profesora|la niña|el jefe|el señor|mi papá|mi hermano|mi abuelo|mi tío|él|el profesor|el niño) (?:(?:se|ya|no|me|te) )*(?:es|está|era|estaba|fue|puso|quedó|ponía|pone|parece|anda) (?:muy |tan |más |un poco )?(\p{L}+)(?!\p{L})/iu.exec(s))) { const A = ADJ[m[2].toLowerCase()] || (/ad[oa]$|id[oa]$|pálid[oa]$/.test(m[2]) ? { g: /a$/.test(m[2]) ? 'f' : 'm' } : null), f = /^(?:la|mi mamá|mi hermana|mi abuela|mi tía|ella)/i.test(m[1]); if (A && A.g && !/^ (?:persona|gente|amiga)/.test(s.slice(m.index + m[0].length)) && !NOUN[m[2].toLowerCase()] && A.g !== (f ? 'f' : 'm') && !/^(?:mejor|peor|claro|seguro)$/.test(m[2]) && !/(?<!\p{L})(?:con|de|para|que|como|a) $/iu.test(s.slice(0, m.index))) bad('gender: ' + m[0]); }
  // pronoun after a noun and a question mark: ¿Las boletas? Los tiene
  if ((m = /¿(?:y )?(el|la|los|las) (\p{L}+)\? (?:ya )?(lo|la|los|las) \p{L}+/iu.exec(s)) && { el: 'lo', la: 'la', los: 'los', las: 'las' }[m[1].toLowerCase()] !== m[3].toLowerCase()) bad('pronoun: ' + m[0]);
  if ((m = /(?:^|[.!?;,] )(el|la|los|las) (\p{L}+) (?:ya )?(lo|la|los|las) (\p{L}+)/iu.exec(s)) && rd(m[4].toLowerCase()).length && rd(m[4].toLowerCase()).every(r => /^(?:yo|tú|nosotros)$/.test(r[1])) && m[2] !== 'que' && { el: 'lo', la: 'la', los: 'los', las: 'las' }[m[1].toLowerCase()] !== m[3].toLowerCase() && !NOUN[m[4].toLowerCase()]) bad('pronoun: ' + m[0]);
  if ((m = /(?<!\p{L})(?:a|de) el (?=\p{Ll})/u.exec(s))) bad('al, del: ' + m[0]); re('(\\p{L}+) \\1', 'word twice', k => !/^(?:sí|no|muy|ya|bla|ja|nos|que|poco|casi|tan|más|todo|así|bien|claro|luego|cosa|paso|gota|día|uno|mano|codo|cara|le|se|me|te|si|adiós|bueno|vamos|mil|tic|yo|nunca|lejos|nada|dale|hola|toc|mijo|mija|ay|espere|espera|oiga|mucho|café|la|años?|mira|corre|lo|solo)$/i.test(k[1]));
  // the same small word twice in one clause
  s.split(/[.!?;:,]/).forEach(c => { const k = /(?<!\p{L})(mañana|hoy|ayer|anoche|ahora|aquí|acá|todavía|yo|tú|usted|nada|mucho|también|antes|después)(?!\p{L}).+(?<!\p{L})\1(?!\p{L})/iu.exec(c); if (k && !/nada de nada|hoy por hoy|(?:la|por la|en la|de la|cada|pasado) mañana/i.test(c) && !/ y | o | ni | que | si |cuando|donde|antes y|como/i.test(c.slice(k.index, k.index + k[0].length))) bad('word twice: ' + k[1]); });
  return out;
}
module.exports = { check };
