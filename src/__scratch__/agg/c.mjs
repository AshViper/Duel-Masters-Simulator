import {createServer} from 'vite';import fs from 'fs';
const s=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',logLevel:'silent'});
const {convertOfficialCard:C}=await s.ssrLoadModule('/src/core/cards/officialConvert.ts');
const all=new Map(),sets=[];for(const f of fs.readdirSync('design/official-cache')){const ds=Object.values(JSON.parse(fs.readFileSync('design/official-cache/'+f,'utf8')).cards);if(!ds.length)continue;sets.push(f.split('.')[0]);for(const d of ds){const c=C(d);all.set(c.name,c.support==='full')}}
console.log(all.size,[...all.values()].filter(x=>x).length);console.log(sets.length,sets.join(' '));await s.close()