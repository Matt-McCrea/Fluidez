const n=process.argv[2];const a=require("../../review-in/"+n+".json");
const out=[];
a.filter(l=>l.cefr!=="B1"&&!/^B2|^C/.test(l.cefr)).forEach(l=>{
 const strs=[];
 strs.push(["summary",l.summary]);
 (l.sections||[]).forEach((s,i)=>strs.push(["s"+i,s.html]));
 (l.pitfalls||[]).forEach((p,i)=>strs.push(["p"+i,typeof p==="string"?p:JSON.stringify(p)]));
 strs.forEach(([k,t])=>{ if(!t)return;
  const flags=[];
  if(/\*/.test(t))flags.push("AST");
  const re=/<i>(.*?)<\/i>(\s*\()?/g;let m;const bare=[];
  while((m=re.exec(t))){ if(!m[2]&&m[1].split(/\s+/).length>=2)bare.push(m[1]); }
  if(bare.length||flags.length) out.push(l.id+" ["+k+"] "+flags.join()+"\n  "+t.replace(/\n/g," ")+"\n");
 });
});
console.log(out.join("\n"));console.error(out.length);
