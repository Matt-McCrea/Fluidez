/* ============================================================================
 * GRAMMAR TILES AND CARDS for Juegos' Gramática group.
 *
 *   window.GRAMMAR_TILES  per tile: the board entry (name, icon, rule, blurb), its tags (the
 *                         topic chips; ids are the `t` of the gap items) and its card key.
 *   window.GRAMMAR_CARDS  per tile: one short "?" card in English with Spanish examples.
 *                         { name {es,en}, when [text], table {head [..], rows [[..]]},
 *                           examples [{es,en}] (three), trap text }.
 *                         *word* in a text is shown bold.
 *
 * The gap banks are data/gaps-<tile>.js (tools/es/build-gaps.js); El o la (genero) is generated
 * from data/word-rank.js by js/gameitems.js. Latin American Spanish (Colombia).
 * ========================================================================== */
window.GRAMMAR_TILES = {
  serestar: { name: 'Ser o estar', icon: '🔁', rule: 'es o está', card: 'serestar',
    blurb: 'Una frase con un hueco: ser o estar, hay o está. Toca la palabra o escríbela.',
    tags: { adj: 'Con adjetivos', participio: 'Con participio', lugar: 'Dónde', evento: 'Eventos', hay: 'Hay o está', tener: 'Tener o estar', identidad: 'Quién y qué es', cualidad: 'Cómo es', estado: 'Cómo está', hora: 'Hora y fecha' } },
  pasados: { name: 'Pretérito o imperfecto', icon: '⏳', rule: 'comí o comía', card: 'pasados',
    blurb: 'Dos pasados: lo que pasó y cómo era. Toca la forma o escríbela.',
    tags: { puntual: 'Un hecho terminado', habito: 'Hábitos', descripcion: 'Descripciones', edadhora: 'Edad y hora', interrupcion: 'Una acción interrumpe otra', duracion: 'Cuánto duró', cambio: 'Cambia el sentido', antes: 'Antes y ahora', perf: 'Perfecto y más' } },
  pronombres: { name: 'Pronombres', icon: '👉', rule: 'lo, le, se', card: 'pronombres',
    blurb: 'Lo, la, le, se, me: cuál va en el hueco. Toca la palabra o escríbela.',
    tags: { lole: 'Lo, la, le', directo: 'Lo, la (directo)', indirecto: 'Le, les (indirecto)', selo: 'Se lo', reflexivo: 'Reflexivos', cuerpo: 'Partes del cuerpo', gustar: 'Gustar y parecidos', prep: 'Después de preposición', mandatos: 'Mandatos', posicion: 'Dónde va', impersonal: 'Se impersonal' } },
  subj: { name: 'Subjuntivo o indicativo', icon: '🌀', rule: 'vengo o venga', card: 'subj',
    blurb: 'Subjuntivo o indicativo: lo que el verbo pide. Toca la forma o escríbela.',
    tags: { tiempo: 'Cuando y mientras', deseo: 'Deseo y permiso', relativa: 'Lo que busco', si: 'Si', pasado: 'Pasado', opinion: 'Opinión', impersonal: 'Es importante que', emocion: 'Emociones', orden: 'Órdenes', finalidad: 'Para que', aunque: 'Aunque', duda: 'Duda y certeza' } },
  porpara: { name: 'Por o para', icon: '🎯', rule: 'por o para', card: 'porpara',
    blurb: 'Por o para: la causa o la meta. Toca la palabra o escríbela.',
    tags: { general: 'Por o para', porinf: 'Con infinitivo', paraque: 'Para que', porque: 'Para o porque', meta: 'Meta', persona: 'Para quién', lugar: 'Lugar', plazo: 'Plazo', duracion: 'Duración', intercambio: 'Cambio y precio', motivo: 'Motivo', opinion: 'Opinión' } },
  genero: { name: 'El o la', icon: '🏷️', rule: 'el o la', card: 'genero',
    blurb: 'El género de las palabras más comunes. Toca el artículo o escríbelo.',
    tags: { o: 'Terminadas en o', a: 'Terminadas en a', suf: 'ción, dad, aje, or', exc: 'Excepciones', otras: 'Otras terminaciones' } }
};

window.GRAMMAR_CARDS = {
  serestar: {
    name: { es: 'Ser o estar', en: 'Ser or estar' },
    when: [
      '*Ser* says what something IS: who, what, where from, what it is like, what it is made of, when.',
      '*Estar* says how something is right now and where it is: a mood, a state, a position, a place.',
      'An event takes *ser* (the party is at my place); a thing or a person takes *estar* (my place is in Bogotá).',
      '*Hay* brings something new into the scene; *está* and *están* locate something you already know.'
    ],
    table: { head: ['', 'Ser', 'Estar'], rows: [
      ['Who, what, where from', 'Soy médico. Es de Cali.', ''],
      ['Describing', 'Es tranquilo. (He is a calm person.)', 'Está tranquilo. (He is calm today.)'],
      ['Place', 'La fiesta *es* en mi casa.', 'Mi casa *está* en Bogotá.'],
      ['With a participle', 'Fue cerrada por la policía. (the action)', 'Está cerrada. (the result)'],
      ['New or known', 'Hay un banco cerca.', 'El banco está cerca.']
    ] },
    examples: [
      { es: 'Mi hermano *es* alto, pero hoy *está* muy cansado.', en: 'My brother is tall, but today he is very tired.' },
      { es: 'El concierto *es* en el teatro, y el teatro *está* en el centro.', en: 'The concert is at the theatre, and the theatre is downtown.' },
      { es: '*Hay* una panadería en la esquina. *Está* abierta hasta las diez.', en: 'There is a bakery on the corner. It is open until ten.' }
    ],
    trap: 'Some adjectives change meaning: *ser aburrido* is to be boring, *estar aburrido* is to be bored; *ser listo* is clever, *estar listo* is ready. And hunger, thirst, cold, fear and age use *tener*, not estar: *tengo hambre*, *tiene diez años*.'
  },
  pasados: {
    name: { es: 'Pretérito o imperfecto', en: 'Preterite or imperfect' },
    when: [
      'The *pretérito* (comí, hablé, fui) tells what happened: a finished event, one time, a change, a chain of actions.',
      'The *imperfecto* (comía, hablaba, iba) tells what used to happen or what it was like: habits, descriptions, the scene, the time, the age.',
      'In one story they work together: the imperfect sets the scene and the preterite is what happens in it.',
      'In Colombia a finished past, even today, is the preterite: *hoy fui al banco*, not he ido.'
    ],
    table: { head: ['', 'Pretérito', 'Imperfecto'], rows: [
      ['A single event', 'Ayer *comí* arroz.', ''],
      ['A habit', '', 'Antes *comía* arroz todos los días.'],
      ['Scene and action', 'Salí.', '*Llovía* cuando salí.'],
      ['A time or an age', '', '*Eran* las tres. *Tenía* diez años.'],
      ['Start or end of an action', 'Empezó a llover.', 'Seguía lloviendo.']
    ] },
    examples: [
      { es: 'Cuando *era* niño, *jugaba* fútbol en la calle.', en: 'When I was a boy, I used to play football in the street.' },
      { es: 'Ayer *llegué* tarde porque *había* mucho tráfico.', en: 'Yesterday I arrived late because there was a lot of traffic.' },
      { es: '*Estaba* cocinando cuando *sonó* el teléfono.', en: 'I was cooking when the phone rang.' }
    ],
    trap: 'Some verbs change meaning: *conocí a Ana* is I met her, *conocía a Ana* is I knew her; *supe* is I found out, *sabía* is I knew; *no quise* is I refused, *no quería* is I did not want to.'
  },
  pronombres: {
    name: { es: 'Pronombres', en: 'Pronouns' },
    when: [
      '*Lo, la, los, las* stand for the person or thing itself (him, her, it, them): *lo veo*, *la compré*.',
      '*Le, les* stand for who receives it (to him, to her, to you, to them): *le escribí*, *les dije la verdad*.',
      'With two pronouns the person who receives comes first, and *le* or *les* becomes *se* before lo, la: *se lo di*.',
      '*Me, te, se, nos* also show that you do it to yourself (*me levanto*), and *se* says what people do in general (*se habla español*).'
    ],
    table: { head: ['', 'Replaces', 'Example'], rows: [
      ['lo, la, los, las', 'the thing or person itself', 'La vi ayer. *La* compré.'],
      ['le, les', 'to whom', '*Le* di el libro a Marta.'],
      ['se lo, se la', 'le + lo, le + la', '*Se lo* di ayer.'],
      ['me, te, se, nos', 'yourself', '*Me* lavo las manos.'],
      ['place', 'before the verb, or on the end of an infinitive, a gerund or a command', 'Lo quiero hacer. Quiero hacerlo. ¡Hazlo!']
    ] },
    examples: [
      { es: 'Mi mamá *me* llamó y *le* conté todo.', en: 'My mom called me and I told her everything.' },
      { es: '¿El informe? Ya *se lo* mandé a la jefa.', en: 'The report? I already sent it to the boss.' },
      { es: '*Me* duele la cabeza, voy a lavar*me* la cara.', en: 'My head hurts, I am going to wash my face.' }
    ],
    trap: 'With parts of the body and clothes Spanish does not say my: *me lavo las manos*, *se puso el abrigo*. And in Latin America a man is *lo*, not le: *lo vi*; keep *le* for to him.'
  },
  subj: {
    name: { es: 'Subjuntivo o indicativo', en: 'Subjunctive or indicative' },
    when: [
      'The *indicativo* states what is true, known or happens: *sé que viene*, *cuando llego, saludo*.',
      'The *subjuntivo* is for what is not a fact yet: a wish, an order, a doubt, a feeling, something still to come.',
      'After *cuando* the future takes the subjunctive: *cuando llegue, te llamo*; habits and the past take the indicative.',
      'After *que* the subjunctive describes something you do not know exists: *busco una casa que tenga patio*.'
    ],
    table: { head: ['', 'Indicativo', 'Subjuntivo'], rows: [
      ['Wish, order, permission', '', 'Quiero que *vengas*.'],
      ['Cuando', 'Cuando *llego*, saludo. (habit)', 'Cuando *llegue*, te llamo. (future)'],
      ['A thing you know', 'Tengo un carro que *es* rojo.', ''],
      ['A thing you want', '', 'Busco un carro que *sea* rojo.'],
      ['If', 'Si *llueve*, me quedo.', 'Si *lloviera*, me quedaría.']
    ] },
    examples: [
      { es: 'Espero que *tengas* un buen viaje.', en: 'I hope you have a good trip.' },
      { es: 'Cuando *salgamos* del trabajo, vamos a comer.', en: 'When we get off work, we are going to eat.' },
      { es: 'No hay nadie que *sepa* la respuesta.', en: 'There is nobody who knows the answer.' }
    ],
    trap: 'With the same subject use the infinitive: *quiero ir*, not quiero que yo vaya. After si, never the future: *si llueve*, not si lloverá. *Aunque* takes the indicative for a fact (aunque llueve, salgo) and the subjunctive for a maybe (aunque llueva).'
  },
  porpara: {
    name: { es: 'Por o para', en: 'Por or para' },
    when: [
      '*Para* looks ahead to a goal: a purpose, a receiver, a destination, a deadline, an opinion.',
      '*Por* looks back at the reason or covers the way: a cause, an exchange, a duration, a place you pass through, the means.',
      'With a verb, *para + infinitive* is in order to; *por + infinitive* is the reason it happened.',
      '*Para que* plus the subjunctive gives the purpose when the subject changes.'
    ],
    table: { head: ['', 'Por', 'Para'], rows: [
      ['Reason, goal', 'Lo hice *por* ti. (your sake)', 'Lo hice *para* ti. (you get it)'],
      ['Receiver, exchange', 'Pagué mil *por* el libro.', 'El libro es *para* Ana.'],
      ['Place', 'Pasamos *por* el centro.', 'Salgo *para* Cali.'],
      ['Time', 'Estudié *por* dos horas.', 'Es *para* el lunes.'],
      ['With a verb', 'Me castigaron *por* mentir.', 'Estudio *para* aprender.']
    ] },
    examples: [
      { es: 'Trabajo *para* una empresa pequeña y vivo *por* el centro.', en: 'I work for a small company and I live around downtown.' },
      { es: 'Gracias *por* venir. Esto es *para* ti.', en: 'Thanks for coming. This is for you.' },
      { es: 'Te llamo *para que* sepas la hora, no *por* nada más.', en: 'I am calling so you know the time, not for anything else.' }
    ],
    trap: '*Gracias por* always takes por. And *por qué* (why) is two words and a question; *porque* (because) is one word and an answer; *para qué* asks the purpose, *por qué* asks the cause.'
  },
  genero: {
    name: { es: 'El o la', en: 'El or la' },
    when: [
      'Every noun is masculine (*el*, *un*) or feminine (*la*, *una*), and the article, the adjective and the pronoun all agree with it.',
      'Most nouns in *o* are masculine and most in *a* are feminine: *el libro*, *la casa*.',
      'Nouns in *ción, sión, dad, tad, tud* are feminine: *la canción*, *la ciudad*. Nouns in *aje, or, ambre* and the Greek *ma* are masculine: *el viaje*, *el problema*.',
      'Nouns in *e* or in a consonant have no safe rule: learn the article with the word.'
    ],
    table: { head: ['Ending', 'Usually', 'Examples'], rows: [
      ['o', 'el', 'el libro, el trabajo'],
      ['a', 'la', 'la casa, la mesa'],
      ['ción, sión, dad, tad, tud', 'la', 'la canción, la ciudad'],
      ['aje, or, ma', 'el', 'el viaje, el calor, el tema'],
      ['e, l, r, n, s, z', 'learn it', 'el coche, la noche, el papel, la flor']
    ] },
    examples: [
      { es: '*El* día está bonito y *la* mano ya no me duele.', en: 'The day is nice and my hand no longer hurts.' },
      { es: '*El* problema es *la* falta de tiempo.', en: 'The problem is the lack of time.' },
      { es: '*El* agua fría es buena, pero *las* aguas del río no.', en: 'Cold water is good, but the river waters are not.' }
    ],
    trap: 'The exceptions are common: *el día*, *el mapa*, *el planeta* are masculine; *la mano*, *la foto*, *la moto* are feminine. *Agua*, *águila*, *alma* and *hambre* are feminine but take *el* in the singular (*el agua fría*, *mucha hambre*).'
  }
};
