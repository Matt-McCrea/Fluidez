import json
L=[]
def a(i,f,r): L.append({"id":i,"find":f,"replace":r})
i='gr-oraciones-actitud-hablante-a1'
a(i,'<i>Soy español</i> / <i>No soy español</i>.','<i>Soy español</i> / <i>No soy español</i> (I am Spanish / I am not Spanish).')
a(i,'<i>No me llamo Ana</i>.','<i>No me llamo Ana</i> (My name is not Ana).')
a(i,'<i>¿Te llamas Ana?</i>: literally','<i>¿Te llamas Ana?</i> (Is your name Ana?): literally')
a(i,'<i>¿Cuándo vienes?</i>','<i>¿Cuándo vienes?</i> (When are you coming?)')
a(i,'<i>¿De dónde eres?</i>','<i>¿De dónde eres?</i> (Where are you from?)')
a('fn-silencio-a1','<i>Silencio, por favor</i> turns','<i>Silencio, por favor</i> (Quiet, please) turns')
i='gr-indefinido-irregular-a2'
a(i,'<i>*Tení</i>, <i>*hací</i> and <i>*poní</i> follow the regular pattern','Not <i>tení</i>, <i>hací</i> or <i>poní</i>: they follow the regular pattern')
a(i,'never <i>*tuvé</i> or <i>*pudó</i>','never <i>tuvé</i> or <i>pudó</i>')
a(i,'<i>*Dijieron</i> is the commonest slip','Writing <i>dijieron</i> is the commonest slip')
i='dc-deixis-temporal-a2'
a(i,'<i>Antes de</i> and <i>después de</i> + infinitive','<i>Antes de</i> (before) and <i>después de</i> (after) + infinitive')
a(i,'something said as <i>ayer</i> becomes <i>el día anterior</i> once','something said as <i>ayer</i> (yesterday) becomes <i>el día anterior</i> (the day before) once')
i='gr-perfecto-vs-indefinido-a2'
a(i,'you are back to the preterite: <i>Fui a Cartagena en 2019.</i>','you are back to the preterite: <i>Fui a Cartagena en 2019.</i> I went to Cartagena in 2019.')
a(i,'(<i>todavía no terminé</i>)','(<i>todavía no terminé</i>, I have not finished yet)')
a(i,'<i>¿Has visto la película?</i> asks whether you have ever seen it; <i>¿Viste la película anoche?</i> asks about last night. In Spain you will hear <i>hoy he ido</i> for','<i>¿Has visto la película?</i> (Have you seen the film?) asks whether you have ever seen it; <i>¿Viste la película anoche?</i> (Did you see the film last night?) asks about last night. In Spain you will hear <i>hoy he ido</i> (today I have gone) for')
a(i,'<i>¿Ya comiste?</i> and <i>hoy fui</i> are the normal','<i>¿Ya comiste?</i> (Have you eaten yet?) and <i>hoy fui</i> (today I went) are the normal')
a(i,'<i>*He ido a Bogotá en 2020</i> sounds wrong. Say <i>Fui a Bogotá en 2020</i>.','<i>He ido a Bogotá en 2020</i> (I have been to Bogotá in 2020) sounds wrong. Say <i>Fui a Bogotá en 2020</i> (I went to Bogotá in 2020).')
i='nt-localizacion-tiempo-a2'
a(i,'<i>Esta mañana/tarde/noche/semana, este mes/año</i> mark','<i>Esta mañana/tarde/noche/semana, este mes/año</i> (this morning/afternoon/evening/week, this month/year) mark')
a(i,'<i>la semana/el mes/el año pasado</i>,','<i>la semana/el mes/el año pasado</i> (last week/month/year),')
a(i,'<i>La semana/el mes/el año que viene</i> and','<i>La semana/el mes/el año que viene</i> (next week/month/year) and')
a(i,'<i>Vivo en Bogotá desde hace cinco años</i>, or <i>Hace cinco años que vivo en Bogotá</i>.','<i>Vivo en Bogotá desde hace cinco años</i> (I have lived in Bogotá for five years), or <i>Hace cinco años que vivo en Bogotá</i> (same meaning).')
a(i,'(<i>hacen dos años</i>); the neutral standard keeps it invariable: <i>hace dos años</i>.','(<i>hacen dos años</i>); the neutral standard keeps it invariable: <i>hace dos años</i> (two years ago).')
i='task-a2-hoy-ayer'
a(i,'<i>Hoy fui al supermercado.</i>','<i>Hoy fui al supermercado.</i> (Today I went to the supermarket.)')
a(i,'<i>Todavía no he llamado a mi mamá.</i> <i>Nunca he ido a un partido de fútbol.</i>','<i>Todavía no he llamado a mi mamá.</i> (I have not called my mum yet.) <i>Nunca he ido a un partido de fútbol.</i> (I have never been to a football match.)')
a(i,'Anoche cené con unos amigos.</i>','Anoche cené con unos amigos.</i> (On Monday I worked late. On Wednesday, at last, I went to the gym. Last night I had dinner with some friends.)')
a(i,'<i>Estaba cansada, pero fui.</i>','<i>Estaba cansada, pero fui.</i> (I was tired, but I went.)')
i='gr-ser-estar-adjetivos-a2'
a(i,'<i>¿Estás listo?</i> is the everyday','<i>¿Estás listo?</i> (Are you ready?) is the everyday')
a(i,'<i>La sopa está deliciosa.</i> Saying','<i>La sopa está deliciosa.</i> (The soup is delicious.) Saying')
a(i,'<i>Es profesora. Es de Pasto.</i>','<i>Es profesora. Es de Pasto.</i> (She is a teacher. She is from Pasto.)')
a(i,'<i>Está en la oficina.</i>','<i>Está en la oficina.</i> (He is in the office.)')
a(i,'<i>La fiesta es en mi casa.</i>','<i>La fiesta es en mi casa.</i> (The party is at my house.)')
a(i,'<i>*Soy aburrido</i> tells','<i>Soy aburrido</i> tells')
a(i,'<i>la sopa está rica</i>.','<i>la sopa está rica</i> (the soup tastes good).')
a(i,'<i>La reunión es en la sala 3</i>, not <i>*la reunión está en la sala 3</i>','<i>La reunión es en la sala 3</i> (The meeting is in room 3), not <i>la reunión está en la sala 3</i>')
a('task-a2-antes','Habits (<i>iba todos los días</i>), descriptions (<i>la casa era pequeña</i>), age (<i>tenía diez años</i>), ongoing states (<i>no me gustaba</i>).','Habits (<i>iba todos los días</i>, I went every day), descriptions (<i>la casa era pequeña</i>, the house was small), age (<i>tenía diez años</i>, I was ten years old), ongoing states (<i>no me gustaba</i>, I did not like it).')
i='gn-narrar-anecdota-a2'
a(i,'<i>era muy temprano, había una mujer, la señora era muy guapa</i>)','<i>era muy temprano, había una mujer, la señora era muy guapa</i>: it was very early, there was a woman, the lady was very pretty)')
a(i,'<i>fui, nadé, desperté, empezó, fuimos, llamamos, sacó</i>)','<i>fui, nadé, desperté, empezó, fuimos, llamamos, sacó</i>: I went, I swam, I woke up, it began, we went, we called, he took out)')
a(i,'<i>La señora era muy guapa. Era rubia, tenía el pelo largo...</i>)','<i>La señora era muy guapa. Era rubia, tenía el pelo largo...</i> (The lady was very pretty. She was blonde, she had long hair...))')
a(i,'<i>Me dijo: «¿Eres española?». Yo dije: «No, soy inglesa»</i>)','<i>Me dijo: «¿Eres española?». Yo dije: «No, soy inglesa»</i> (She said to me: "Are you Spanish?" I said: "No, I am English"))')
a(i,'<i>De repente</i> and <i>entonces</i> are','<i>De repente</i> (suddenly) and <i>entonces</i> (then) are')
i='gr-comparativos-a2'
a(i,'<i>Juan es más alto que yo</i>, <i>Tengo menos tiempo que tú</i>.','<i>Juan es más alto que yo</i> (Juan is taller than me), <i>Tengo menos tiempo que tú</i> (I have less time than you).')
a(i,'<i>Juan es tan alto como yo</i>.','<i>Juan es tan alto como yo</i> (Juan is as tall as me).')
a(i,'<i>tanto dinero, tanta gente, tantos libros, tantas casas</i> + <i>como</i>','<i>tanto dinero, tanta gente, tantos libros, tantas casas</i> (so much money, so many people, so many books, so many houses) + <i>como</i>')
a(i,'<i>Juan corre tanto como yo</i>.','<i>Juan corre tanto como yo</i> (Juan runs as much as I do).')
a(i,'<i>tanta gente</i>, not <i>*tan gente</i>','<i>tanta gente</i> (so many people), not <i>tan gente</i>')
a(i,'(<i>tantos libros</i>); modifying a verb it never changes (<i>corre tanto</i>)','(<i>tantos libros</i>, so many books); modifying a verb it never changes (<i>corre tanto</i>, he runs so much)')
i='gr-posesivos-tonicos-a2'
a(i,'<i>Ese abrigo no está mal, pero prefiero el mío</i> ("mine")','<i>Ese abrigo no está mal, pero prefiero el mío</i> (That coat is not bad, but I prefer mine) ("mine")')
a(i,'<i>¿De quién es este libro?<br>Mío.</i>','<i>¿De quién es este libro?<br>Mío.</i> (Whose book is this? Mine.)')
a(i,'(<i>son mías</i>)','(<i>son mías</i>, they are mine)')
i='nt-cualidad-material-a2'
a(i,'<i>La camisa es de algodón</i>:','<i>La camisa es de algodón</i> (The shirt is made of cotton):')
a(i,'<i>Es redondo</i>, <i>Es cuadrado</i>.','<i>Es redondo</i> (It is round), <i>Es cuadrado</i> (It is square).')
a(i,'<i>es de algodón</i>, not <i>*es de un algodón</i>','<i>es de algodón</i> (it is made of cotton), not <i>es de un algodón</i>')
i='gn-describir-persona-a2'
a(i,'add a comparison: <i>Me parezco un poco a Shakira, pero ella es más guapa.</i>','add a comparison: <i>Me parezco un poco a Shakira, pero ella es más guapa.</i> (I look a bit like Shakira, but she is prettier.)')
a(i,'me regalaron una chaqueta.</i>','me regalaron una chaqueta.</i> (when I arrived it was cold and my flatmates gave me a jacket.)')
a(i,'(<i>tengo muchos amigos</i>)','(<i>tengo muchos amigos</i>, I have many friends)')
a(i,'(<i>hacía frío</i>)','(<i>hacía frío</i>, it was cold)')
i='task-a2-comparar'
a(i,'<i>más caro que</i>, <i>menos caro que</i>.','<i>más caro que</i> (more expensive than), <i>menos caro que</i> (less expensive than).')
a(i,'<i>tan caro como</i>, <i>igual de caro que</i>.','<i>tan caro como</i> (as expensive as), <i>igual de caro que</i> (just as expensive as).')
a(i,'<i>el más caro de todos</i>.','<i>el más caro de todos</i> (the most expensive of all).')
i='gr-causales-a2'
a(i,'<i>No vine porque estaba enfermo</i>:','<i>No vine porque estaba enfermo</i> (I did not come because I was ill):')
a(i,'<i>*Voy a comer, como tengo hambre</i> does not work','<i>Voy a comer, como tengo hambre</i> (I am going to eat, as I am hungry) does not work')
a(i,'(<i>Habla como un experto</i>)','(<i>Habla como un experto</i>, he speaks like an expert)')
i='fn-aconsejar-a2'
a(i,'<i>Puedes</i> offers an option; <i>tienes que</i> pushes personally; <i>hay que</i> and <i>es necesario</i> state','<i>Puedes</i> (you can) offers an option; <i>tienes que</i> (you have to) pushes personally; <i>hay que</i> (one has to) and <i>es necesario</i> (it is necessary) state')
a(i,'(<i>Come más</i>)','(<i>Come más</i>, eat more)')
a(i,'(<i>Estás muy delgado</i>)','(<i>Estás muy delgado</i>, you are very thin)')
i='fn-proponer-sugerir-a2'
a(i,'(<i>vamos, nos vemos, tomamos</i>)','(<i>vamos, nos vemos, tomamos</i>: let us go, let us meet, let us have something)')
a(i,'<i>¿Por qué no...?</i> and <i>¿Qué tal si...?</i> wrap','<i>¿Por qué no...?</i> (Why not...?) and <i>¿Qué tal si...?</i> (How about if...?) wrap')
a(i,'<i>¿Vienes a...?</i> proposes','<i>¿Vienes a...?</i> (Are you coming to...?) proposes')
a(i,'the way <i>¿vamos?</i> is.','the way <i>¿vamos?</i> (shall we go?) is.')
i='task-a2-razones'
a(i,'<i>Estudio español porque me gusta</i> versus <i>Estudio español para trabajar en Madrid</i>:','<i>Estudio español porque me gusta</i> (I study Spanish because I like it) versus <i>Estudio español para trabajar en Madrid</i> (I study Spanish to work in Madrid):')
a(i,'<i>Yo que tú…</i>, <i>Lo mejor es…</i>, <i>Si fuera tú…</i>','<i>Yo que tú…</i> (If I were you…), <i>Lo mejor es…</i> (The best thing is…), <i>Si fuera tú…</i> (If I were you…)')
i='gr-objeto-indirecto-a2'
a(i,'<i>Escribí una postal a mis padres → Les escribí una postal</i>','<i>Escribí una postal a mis padres → Les escribí una postal</i> (I wrote a postcard to my parents → I wrote them a postcard)')
a(i,'<i>Te doy los ejercicios a ti</i>.','<i>Te doy los ejercicios a ti</i> (I give you the exercises).')
a(i,'<i>Les robaron la cartera a muchas personas</i> (the wallet is the direct object;','<i>Les robaron la cartera a muchas personas</i> (They stole the wallet from many people; the wallet is the direct object;')
a(i,'<i>Le rompieron las gafas a Ana</i>, <i>Me duele la cabeza</i>.','<i>Le rompieron las gafas a Ana</i> (They broke Ana\'s glasses), <i>Me duele la cabeza</i> (My head hurts).')
a(i,'<i>Me preparo el desayuno</i> (reflexive,','<i>Me preparo el desayuno</i> (I make myself breakfast; reflexive,')
a(i,'<i>A mí me encanta comer fuera</i>.','<i>A mí me encanta comer fuera</i> (I love eating out).')
i='gr-pronombres-tonicos-a2'
a(i,'<i>para mí</i>, <i>sin ti</i>, <i>de mí</i>.','<i>para mí</i> (for me), <i>sin ti</i> (without you), <i>de mí</i> (about me).')
a(i,'(<i>para él</i>, <i>para nosotros</i>)','(<i>para él</i>, for him; <i>para nosotros</i>, for us)')
a(i,'it fuses into <i>conmigo</i> and <i>contigo</i>, single','it fuses into <i>conmigo</i> (with me) and <i>contigo</i> (with you), single')
a(i,'<i>*con mí</i> and <i>*con ti</i> simply do not exist','Forms such as <i>con mí</i> and <i>con ti</i> simply do not exist')
a(i,'<i>A mí me gusta el café, a ti te gusta el té</i>.','<i>A mí me gusta el café, a ti te gusta el té</i> (I like coffee, you like tea).')
a(i,'never write or say <i>*con mí</i>, <i>*con ti</i>.','never write or say <i>con mí</i> or <i>con ti</i>.')
i='task-a2-pronombres'
a(i,'<i>Se lo di</i>: when both','<i>Se lo di</i> (I gave it to him or her): when both')
a(i,'Before a conjugated verb (<i>lo compré</i>), or stuck onto an infinitive or gerund (<i>voy a comprarlo</i> / <i>lo voy a comprar</i>:','Before a conjugated verb (<i>lo compré</i>, I bought it), or stuck onto an infinitive or gerund (<i>voy a comprarlo</i> / <i>lo voy a comprar</i>, I am going to buy it:')
i='gr-pronombres-posicion-a2'
a(i,'<i>*Voy lo a ver</i> puts the pronoun in the middle.','Writing <i>voy lo a ver</i> puts the pronoun in the middle.')
a(i,'<i>*Lo hay que hacer</i> is wrong even though <i>lo tengo que hacer</i> is fine. With <i>hay que</i>, the pronoun only goes on the end: <i>hay que hacerlo</i>.','<i>Lo hay que hacer</i> is wrong even though <i>lo tengo que hacer</i> (I have to do it) is fine. With <i>hay que</i>, the pronoun only goes on the end: <i>hay que hacerlo</i> (it has to be done).')
i='fn-atenuar-orden-a2'
a(i,'<i>Envía esto por fax, por favor</i>.','<i>Envía esto por fax, por favor</i> (Send this by fax, please).')
a(i,'<i>¿Puedes venir un momento, por favor?</i> (<i>tú</i>) or, more formally, <i>¿Podría venir un momento?</i> (<i>usted</i>).','<i>¿Puedes venir un momento, por favor?</i> (Can you come for a moment, please?; <i>tú</i>) or, more formally, <i>¿Podría venir un momento?</i> (Could you come for a moment?; <i>usted</i>).')
a(i,'<i>Hay que comprar carne, fruta y verduras; no tenemos nada en casa</i>.','<i>Hay que comprar carne, fruta y verduras; no tenemos nada en casa</i> (We need to buy meat, fruit and vegetables; we have nothing at home).')
i='fn-acceder-peticion-a2'
a(i,'<i>Sí, claro</i> and a bare <i>Está bien</i> agree','<i>Sí, claro</i> (Yes, of course) and a bare <i>Está bien</i> (That is fine) agree')
a(i,'<i>Bueno, está bien</i> (with a heavier','<i>Bueno, está bien</i> (Well, all right; with a heavier')
a(i,'<i>Bueno, no sé...</i> avoids','<i>Bueno, no sé...</i> (Well, I do not know...) avoids')
i='gn-instrucciones-a2'
a(i,'(<i>Aprieta, gira, añade</i>)','(<i>Aprieta, gira, añade</i>: press, turn, add)')
a(i,'(<i>Añadir sal</i>)','(<i>Añadir sal</i>, add salt)')
a(i,'(primero, luego, después, por último)','(primero, luego, después, por último: first, then, afterwards, finally)')
i='task-a2-pedir'
a(i,'Imperative (<i>Abre la ventana</i>) · present question (<i>¿Abres la ventana?</i>) · <i>poder</i> (<i>¿Puedes abrir…?</i>) · conditional (<i>¿Podrías…?</i>) · impersonal distance (<i>¿Se podría…?</i>)','Imperative (<i>Abre la ventana</i>, open the window) · present question (<i>¿Abres la ventana?</i>, are you opening the window?) · <i>poder</i> (<i>¿Puedes abrir…?</i>, can you open…?) · conditional (<i>¿Podrías…?</i>, could you…?) · impersonal distance (<i>¿Se podría…?</i>, would it be possible…?)')
a(i,'<i>Es que…</i>, <i>Lo siento, pero…</i>, <i>Me temo que no va a poder ser</i>.','<i>Es que…</i> (The thing is…), <i>Lo siento, pero…</i> (I am sorry, but…), <i>Me temo que no va a poder ser</i> (I am afraid it will not be possible).')
i='gn-conversacion-transaccional-a2'
a(i,'<i>Tenemos estos modelos. ¿Le gustan?</i>, <i>¿Cómo le quedan?</i>','<i>Tenemos estos modelos. ¿Le gustan?</i> (We have these models. Do you like them?), <i>¿Cómo le quedan?</i> (How do they fit you?)')
a(i,'<i>¿Puedo probármelos?</i> asks','<i>¿Puedo probármelos?</i> (Can I try them on?) asks')
a(i,'<i>Sí, es la talla 40.</i>','<i>Sí, es la talla 40.</i> (Yes, it is size 40.)')
a(i,'Sí, porque ¡vaya invierno!</i>','Sí, porque ¡vaya invierno!</i> (Let us hope this cold passes. Yes, what a winter!)')
i='fn-responder-telefono-a2'
a(i,'<i>¿Aló?</i> opens','<i>¿Aló?</i> (Hello?) opens')
a(i,'confirm with <i>Sí, soy yo</i>.','confirm with <i>Sí, soy yo</i> (Yes, it is me).')
a(i,'(<i>Un momento, por favor</i>), say it\'s the wrong number (<i>No, se equivoca</i>), say the person is unavailable (<i>Ahora no puede pasar al teléfono</i>), or offer to take a message (<i>¿Quiere dejar un mensaje?</i>)','(<i>Un momento, por favor</i>, one moment, please), say it\'s the wrong number (<i>No, se equivoca</i>, no, you have the wrong number), say the person is unavailable (<i>Ahora no puede pasar al teléfono</i>, he or she cannot come to the phone now), or offer to take a message (<i>¿Quiere dejar un mensaje?</i>, would you like to leave a message?)')
a(i,'A bare <i>¿Quién eres?</i> on','A bare <i>¿Quién eres?</i> (Who are you?) on')
a(i,'Confirming identity is <i>Sí, soy yo</i>, not','Confirming identity is <i>Sí, soy yo</i> (Yes, it is me), not')
i='fn-preguntar-conocimiento-a2'
a(i,'<i>¿sabes...?</i> for facts/skills, <i>¿conoces...?</i> for','<i>¿sabes...?</i> (do you know...?) for facts/skills, <i>¿conoces...?</i> (do you know...?) for')
a(i,'<i>¿Has aprendido/estudiado...?</i> asks','<i>¿Has aprendido/estudiado...?</i> (Have you learned/studied...?) asks')
a(i,'(<i>¿No saben...?</i>)','(<i>¿No saben...?</i>, don\'t they know...?)')
json.dump(L,open('../03.json','w'),ensure_ascii=False,indent=1)
