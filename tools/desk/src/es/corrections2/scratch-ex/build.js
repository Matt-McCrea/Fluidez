const fs=require("fs");
for(const n of ["01","02"]){
 const a=require("../../review-in/"+n+".json"); const E=require("./e"+n+".js");
 const strs=id=>{const l=a.find(x=>x.id===id);const o=[];(function w(v){if(typeof v==="string")o.push(v);else if(v&&typeof v==="object")Object.values(v).forEach(w)})(l);return o;};
 const out=[];let bad=0;
 for(const [id,f,r] of E){
  const l=a.find(x=>x.id===id); if(!l){console.log(n,"NOID",id);bad++;continue}
  if(!["A1","A2"].includes(l.cefr)){console.log("B1+",id);bad++}
  const c=strs(id).reduce((s,t)=>s+t.split(f).length-1,0);
  if(c!==1){console.log(n,"COUNT",c,id,f.slice(0,60));bad++}
  if(/[—–]| - /.test(r)){console.log("DASH",id,r.slice(0,50));bad++}
  out.push({id,find:f,replace:r});
 }
 // overlap check: apply all sequentially on lesson strings
 const by={};out.forEach(o=>(by[o.id]=by[o.id]||[]).push(o));
 for(const id in by){let t=strs(id).join("\u0001");for(const o of by[id]){if(t.split(o.find).length!==2){console.log("OVERLAP",id,o.find.slice(0,50));bad++}t=t.replace(o.find,()=>o.replace)}}
 fs.writeFileSync("../"+n+".json",JSON.stringify(out,null,1));
 console.log(n,out.length,"bad",bad);
 // remaining asterisks
 a.filter(l=>["A1","A2"].includes(l.cefr)).forEach(l=>{let t=strs(l.id).join("\u0001");(by[l.id]||[]).forEach(o=>t=t.replace(o.find,()=>o.replace));const m=t.match(/.{30}\*.{20}/g);if(m)console.log("AST left",l.id,m.slice(0,3))});
}
