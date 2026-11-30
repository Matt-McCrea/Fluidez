import json
L=[]
def a(i,f,r): L.append({"id":i,"find":f,"replace":r})
a('task-a2-gestion','<i>¿Aló?</i> (Spain:','<i>¿Aló?</i> (Hello?; Spain:')
a('task-a2-gestion','<i>Es que…</i> introduces','<i>Es que…</i> (The thing is…) introduces')
a('task-a2-gestion','<i>Quería cambiar esto, es que me queda pequeño.</i>','<i>Quería cambiar esto, es que me queda pequeño.</i> (I wanted to change this, the thing is it is too small for me.)')
i='fn-preguntar-estado-animo-a2'
a(i,'<i>¿Qué tal estás?</i> and <i>¿Cómo estás?</i> ask','<i>¿Qué tal estás?</i> (How are you?) and <i>¿Cómo estás?</i> (How are you?) ask')
a(i,'<i>¿Estás bien?</i> is not a general','<i>¿Estás bien?</i> (Are you OK?) is not a general')
a(i,'Asking <i>¿Estás bien?</i> as a plain','Asking <i>¿Estás bien?</i> (Are you OK?) as a plain')
i='fn-felicitar-a2'
a(i,'<i>Felicitaciones por el ascenso</i>, <i>Felicidades por tu santo</i>.','<i>Felicitaciones por el ascenso</i> (Congratulations on the promotion), <i>Felicidades por tu santo</i> (Congratulations on your saint\'s day).')
a(i,'<i>Felicitaciones por haber aprobado</i>.','<i>Felicitaciones por haber aprobado</i> (Congratulations on passing).')
a(i,'there is no <i>*felicidad</i> as a greeting, though <i>la felicidad</i> is','there is no singular <i>felicidad</i> as a greeting, though <i>la felicidad</i> (happiness) is')
i='gr-formulas-subjuntivo-a2'
a(i,'<i>¡Que le vaya bien!</i> <i>¡Que se mejore!</i>','<i>¡Que le vaya bien!</i> (All the best!) <i>¡Que se mejore!</i> (Get well soon!)')
a(i,'<i>¿Crees que va a hacer sol?</i> <i>¡Ojalá!</i>','<i>¿Crees que va a hacer sol?</i> (Do you think it will be sunny?) <i>¡Ojalá!</i> (I hope so!)')
a(i,'<i>Ojalá que te mejores pronto.</i>','<i>Ojalá que te mejores pronto.</i> (I hope you get better soon.)')
a(i,'to a friend: <i>No te preocupes.</i> To someone you call <i>usted</i>: <i>No se preocupe.</i>','to a friend: <i>No te preocupes.</i> (Do not worry.) To someone you call <i>usted</i>: <i>No se preocupe.</i> (Do not worry.)')
a(i,'<i>*¡Que te mejoras!</i> uses the ordinary present.','Not <i>¡Que te mejoras!</i>, which uses the ordinary present.')
i='fn-preguntar-deseos-a2'
a(i,'<i>¿Quieres...?</i> asks plainly. <i>¿Te gustaría...?</i> reads','<i>¿Quieres...?</i> (Do you want...?) asks plainly. <i>¿Te gustaría...?</i> (Would you like...?) reads')
a(i,'<i>¿Te gustaría un café?</i> but <i>¿Te gustarían unas vacaciones?</i>','<i>¿Te gustaría un café?</i> (Would you like a coffee?) but <i>¿Te gustarían unas vacaciones?</i> (Would you like a holiday?)')
a(i,'<i>Sí, me encantaría</i> accepts warmly; <i>La verdad es que no tengo muchas ganas</i> declines','<i>Sí, me encantaría</i> (Yes, I would love to) accepts warmly; <i>La verdad es que no tengo muchas ganas</i> (The truth is I do not really feel like it) declines')
i='task-a2-animo'
a(i,'<i>¡No me digas!</i> or <i>¡No lo puedo creer!</i>. Small news gets <i>¡Ah, qué bien!</i>.','<i>¡No me digas!</i> (You do not say!) or <i>¡No lo puedo creer!</i> (I cannot believe it!). Small news gets <i>¡Ah, qué bien!</i> (Oh, how nice!).')
a(i,'¿Cuándo empiezas?</i>','¿Cuándo empiezas?</i> (They gave me the job. Congratulations! When do you start?)')
a(i,'(<i>vaya</i>, <i>lo siento</i>)','(<i>vaya</i>, oh dear; <i>lo siento</i>, I am sorry)')
i='nt-posicion-relativa-distancia-a2'
a(i,'<i>Dentro (de)</i>, <i>fuera (de)</i>, <i>debajo (de)</i>, <i>encima (de)</i> (or <i>arriba de</i> in much of Spanish America), <i>delante (de)</i>, <i>detrás (de)</i>, <i>alrededor (de)</i>.','<i>Dentro (de)</i> (inside), <i>fuera (de)</i> (outside), <i>debajo (de)</i> (under), <i>encima (de)</i> (on top of; or <i>arriba de</i> in much of Spanish America), <i>delante (de)</i> (in front of), <i>detrás (de)</i> (behind), <i>alrededor (de)</i> (around).')
a(i,'<i>¿Cuántos kilómetros hay desde aquí hasta Valencia?</i> names','<i>¿Cuántos kilómetros hay desde aquí hasta Valencia?</i> (How many kilometres is it from here to Valencia?) names')
a(i,'<i>Desde aquí hay dos kilómetros</i>','<i>Desde aquí hay dos kilómetros</i> (From here it is two kilometres)')
i='gn-describir-lugar-a2'
a(i,'<i>Todo recto y a la derecha está el baño... A la izquierda están el dormitorio... Al fondo hay una silla.</i>','<i>Todo recto y a la derecha está el baño... A la izquierda están el dormitorio... Al fondo hay una silla.</i> (Straight on and to the right is the bathroom... On the left are the bedroom... At the back there is a chair.)')
a(i,'others: <i>Las casas de mis amigos son más grandes, pero no viven solos. A mí me gusta vivir solo.</i>','others: <i>Las casas de mis amigos son más grandes, pero no viven solos. A mí me gusta vivir solo.</i> (My friends\' houses are bigger, but they do not live alone. I like living alone.)')
a('fn-dirigirse-a2','with <i>perdona/perdone</i> softens','with <i>perdona/perdone</i> (excuse me) softens')
i='task-a2-sitio'
a(i,'<i>Dentro, fuera, alrededor, al fondo, a lo largo de, enfrente</i>.','<i>Dentro, fuera, alrededor, al fondo, a lo largo de, enfrente</i> (inside, outside, around, at the back, along, opposite).')
a(i,'<i>A cinco minutos caminando</i>, <i>a dos manzanas</i>, <i>justo al lado</i>, <i>un poco más allá</i>.','<i>A cinco minutos caminando</i> (five minutes on foot), <i>a dos manzanas</i> (two blocks away), <i>justo al lado</i> (right next door), <i>un poco más allá</i> (a little further on).')
a('gn-generos-escritos-a2','(horóscopos, recetas, noticias)','(horóscopos, recetas, noticias: horoscopes, recipes, news)')
i='gr-articulo-definido-distribucion-a2'
a(i,'<i>el agua, el aula</i>.','<i>el agua, el aula</i> (the water, the classroom).')
a(i,'<i>el agua fría, las aguas frías</i>.','<i>el agua fría, las aguas frías</i> (the cold water, the cold waters).')
a(i,'What does not work is <i>*Juego a tenis</i>.','What does not work is <i>Juego a tenis</i>.')
a(i,'<i>todos los libros</i>, not <i>*los todos libros</i>','<i>todos los libros</i> (all the books), not <i>los todos libros</i>')
a(i,'<i>los dos amigos</i>.','<i>los dos amigos</i> (the two friends).')
a(i,'<i>el águila negra</i>, not <i>*el águila negro</i>','<i>el águila negra</i> (the black eagle), not <i>el águila negro</i>')
a(i,'<i>*los todos libros</i> is always wrong','<i>los todos libros</i> is always wrong')
a(i,'never <i>*jugar a tenis</i>','never <i>jugar a tenis</i>')
i='gr-cuantificadores-a2'
a(i,'<i>todos los días</i>, <i>todos mis amigos</i>, never a bare <i>*todo días</i>','<i>todos los días</i> (every day), <i>todos mis amigos</i> (all my friends), never a bare <i>todo días</i>')
a(i,'<i>¿Comiste algo?<br>Todo.</i>','<i>¿Comiste algo?<br>Todo.</i> (Did you eat anything? Everything.)')
a(i,'<i>Otro café</i>, never <i>*un otro café</i>','<i>Otro café</i> (another coffee), never <i>un otro café</i>')
a(i,'<i>el otro día</i>.','<i>el otro día</i> (the other day).')
a(i,'(<i>demasiada gente</i>)','(<i>demasiada gente</i>, too many people)')
a(i,'(<i>habla demasiado</i>, <i>es demasiado caro</i>)','(<i>habla demasiado</i>, he talks too much; <i>es demasiado caro</i>, it is too expensive)')
i='task-a2-escribir'
a(i,'<i>Estaba comiendo</i>, <i>salí corriendo</i>, <i>siguió hablando</i>.','<i>Estaba comiendo</i> (I was eating), <i>salí corriendo</i> (I ran out), <i>siguió hablando</i> (he kept talking).')
a(i,'opens <i>Estimado/a</i> or <i>Buenos días</i>, uses <i>usted</i> throughout, and closes <i>Un cordial saludo</i>.','opens <i>Estimado/a</i> (Dear) or <i>Buenos días</i> (Good morning), uses <i>usted</i> throughout, and closes <i>Un cordial saludo</i> (Kind regards).')
i='gr-articulo-definido-valores-a2'
a(i,'<i>¿Puedes cerrar la puerta?</i>','<i>¿Puedes cerrar la puerta?</i> (Can you close the door?)')
a(i,'<i>Me duele la cabeza</i>, not <i>*Me duele mi cabeza</i>','<i>Me duele la cabeza</i> (My head hurts), not <i>Me duele mi cabeza</i>')
a(i,'<i>me lavo las manos</i>, not <i>*me lavo mis manos</i>','<i>me lavo las manos</i> (I wash my hands), not <i>me lavo mis manos</i>')
i='gr-articulo-indefinido-valores-a2'
a(i,'not <i>*me duele mi dedo</i>','not <i>me duele mi dedo</i>')
a(i,'<i>Hay dos ventanas; una está rota</i> ("one [of them]"','<i>Hay dos ventanas; una está rota</i> (There are two windows; one is broken. "one [of them]"')
a(i,'<i>un dedo</i>, not <i>*mi dedo</i>,','<i>un dedo</i> (a finger), not <i>mi dedo</i>,')
i='gr-nombres-escuetos-a2'
a(i,'<i>*Gente llegó tarde</i> sounds off; Spanish prefers <i>Llegó gente tarde</i> (verb first)','<i>Gente llegó tarde</i> sounds off; Spanish prefers <i>Llegó gente tarde</i> (People arrived late; verb first)')
a(i,'<i>Llegó gente</i>, not <i>*Gente llegó</i>','<i>Llegó gente</i> (People arrived), not <i>Gente llegó</i>')
i='gr-restrictivos-nominales-a2'
a(i,'<i>la casa mía</i> (or simply <i>mi casa</i>), never <i>*la casa de mí</i>','<i>la casa mía</i> (my house; or simply <i>mi casa</i>), never <i>la casa de mí</i>')
a(i,'<i>mi hermano Juan</i>, <i>la calle Alcalá</i>, <i>el teatro Albéniz</i>, not <i>*mi hermano de Juan</i>','<i>mi hermano Juan</i> (my brother Juan), <i>la calle Alcalá</i> (Alcalá Street), <i>el teatro Albéniz</i> (the Albéniz Theatre), not <i>mi hermano de Juan</i>')
i='gn-describir-objeto-a2'
a(i,'(<i>El tomate es rojo</i>)','(<i>El tomate es rojo</i>, the tomato is red)')
a(i,'<i>Tiene piel, carne y semillas. La piel es suave y la carne es blanda.</i>','<i>Tiene piel, carne y semillas. La piel es suave y la carne es blanda.</i> (It has skin, flesh and seeds. The skin is smooth and the flesh is soft.)')
a(i,'<i>Una vez comí las semillas y tuve mucho dolor de estómago; nunca las volví a comer.</i>','<i>Una vez comí las semillas y tuve mucho dolor de estómago; nunca las volví a comer.</i> (Once I ate the seeds and had a bad stomach ache; I never ate them again.)')
a(i,'belongs to: <i>Es tan sano como las frutas con azúcar y tiene muchas vitaminas.</i>','belongs to: <i>Es tan sano como las frutas con azúcar y tiene muchas vitaminas.</i> (It is as healthy as fruit with sugar and has lots of vitamins.)')
i='gr-nucleo-verbal-tipos-a2'
a(i,'(<i>escribir una carta</i>) or without one (<i>trabajar</i>)','(<i>escribir una carta</i>, to write a letter) or without one (<i>trabajar</i>, to work)')
a(i,'(<i>he trabajado</i>), <i>estar + gerundio</i> (<i>estoy trabajando</i>), <i>ir a + infinitivo</i> (<i>voy a trabajar</i>)','(<i>he trabajado</i>, I have worked), <i>estar + gerundio</i> (<i>estoy trabajando</i>, I am working), <i>ir a + infinitivo</i> (<i>voy a trabajar</i>, I am going to work)')
a(i,'<i>Ana es simpática</i>, never <i>*Ana tiene simpática</i>','<i>Ana es simpática</i> (Ana is nice), never <i>Ana tiene simpática</i>')
i='gr-oraciones-simples-a2'
a(i,'<i>¿Prefieres té o café?</i>','<i>¿Prefieres té o café?</i> (Do you prefer tea or coffee?)')
a(i,'<i>¡Estoy cansado!</i>, <i>¡Qué difícil!</i>','<i>¡Estoy cansado!</i> (I am tired!), <i>¡Qué difícil!</i> (How difficult!)')
a(i,'<i>Me ducho por la mañana</i>:','<i>Me ducho por la mañana</i> (I shower in the morning):')
a(i,'<i>Hace frío</i>, <i>Hace dos días que estoy aquí</i>.','<i>Hace frío</i> (It is cold), <i>Hace dos días que estoy aquí</i> (I have been here for two days).')
a(i,'<i>*Hacen dos días</i> is a regional variant','<i>Hacen dos días</i> is a regional variant')
a(i,'Keep it <i>Hace dos días</i> regardless.','Keep it <i>Hace dos días</i> (two days ago) regardless.')
a(i,'<i>Hable con él</i>.','<i>Hable con él</i> (Talk to him).')
i='dc-tematizacion-a2'
a(i,'<i>A mí me encanta</i>, never just <i>A mí encanta</i>','<i>A mí me encanta</i> (I love it), never just <i>A mí encanta</i>')
a(i,'<i>El comienzo del curso</i> uses','<i>El comienzo del curso</i> (the start of the course) uses')
a(i,'(<i>*A mí encanta bailar</i>)','(<i>A mí encanta bailar</i> instead of <i>A mí me encanta bailar</i>, I love dancing)')
json.dump(L,open('../04.json','w'),ensure_ascii=False,indent=1)
