/* node tools/desk/blind.js <gaps file> <out.txt>: index, sentence, shuffled options (no answers) */
const fs=require('fs'),vm=require('vm');const [,,f,o]=process.argv;const c={};c.window=c;c.self=c;vm.createContext(c);vm.runInContext(fs.readFileSync(f,'utf8'),c);
let arr=null;for(const k of Object.keys(c)){const v=c[k];if(Array.isArray(v)&&v[0]&&v[0].q)arr=v;else if(v&&typeof v==='object'&&k!=='window'&&k!=='self'){for(const kk of Object.keys(v))if(Array.isArray(v[kk])&&v[kk][0]&&v[kk][0].q)arr=v[kk];}}
fs.writeFileSync(o,arr.map((x,i)=>[i,x.q,x.o.slice().sort().join(' / ')].join('\t')).join('\n'));console.log(f,arr.length,JSON.stringify(arr[0]));
