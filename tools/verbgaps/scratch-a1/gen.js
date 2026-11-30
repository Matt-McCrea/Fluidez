const fs=require('fs');const C=require('../check-raw.js');
const CF={H:['preterito','presubj','futuro'],N:['preterito','imperfecto','futuro'],S:['preterito','imperfecto','futuro'],F:['preterito','imperfecto','presubj']};
const WH={H:['una costumbre de ahora','a present routine'],N:['una acción de este momento','something happening now'],S:['un hecho de hoy','a fact true today'],F:['un plan para mañana','a near plan']};
const out=[],over=[];
fs.readFileSync('pres.txt','utf8').trim().split('\n').forEach(l=>{
 let [q,inf,person,cat,mk,en]=l.split(';'); if(inf==='bañar'||inf==='acostar')inf+='se';
 const w=q.replace(/\([^)]*\)/,'').replace(/___/,'x').trim().split(/\s+/).length; if(w>9)over.push(w+' '+q);
 const it={q,inf,tense:'presente',person,use:'presente: '+WH[cat][0],confuse:CF[cat],why_es:`${mk} marca ${WH[cat][0]}: presente.`,why_en:`${mk} marks ${WH[cat][1]}: present tense.`,en,band:'A1'};
 it.answer=C.formIn(it,'presente'); it.confuse=it.confuse.filter(x=>C.formIn(it,x)!==it.answer);out.push(it);});
fs.writeFileSync('../raw/presente-a1b.json',JSON.stringify(out,null,1));
const o2=[];
fs.readFileSync('imp.txt','utf8').trim().split('\n').forEach(l=>{
 const [q,inf,person,mk,en]=l.split(';');
 const w=q.replace(/\([^)]*\)/,'').replace(/___/,'x').trim().split(/\s+/).length; if(w>9)over.push(w+' '+q);
 const t=person==='tú';
 const it={q,inf,tense:'imperativo',person,use:'imperativo de '+person+': instrucciones y pedidos',confuse:t?['presente','presubj','impneg']:['presente','impneg'],
  why_es:t?'Hablas a un tú con su nombre: el imperativo de tú es la forma corta.':person==='usted'?'Hablas de usted a alguien: el imperativo de usted pide algo con cortesía.':'Hablas a varios con ustedes: el imperativo de ustedes da una instrucción.',
  why_en:t?'You address a tú by name: the tú command is the short form.':person==='usted'?'You address someone as usted: the usted command makes a polite request.':'You address several people as ustedes: the ustedes command gives an instruction.',en,band:'A1'};
 it.answer=C.formIn(it,'imperativo');o2.push(it);});
fs.writeFileSync('../raw/imperativo-a1b.json',JSON.stringify(o2,null,1));
console.log(over.join('\n'));
