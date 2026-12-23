import {createServer} from 'vite';import fs from 'fs';
const s=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',logLevel:'silent'});
const {convertOfficialCard:C}=await s.ssrLoadModule('/src/core/cards/officialConvert.ts');const {manualLines:M}=await s.ssrLoadModule('/src/ui/components/CardDetail.tsx');
const m=new Map(),per={};for(const f of fs.readdirSync('design/official-cache'))for(const d of Object.values(JSON.parse(fs.readFileSync('design/official-cache/'+f,'utf8')).cards)){const c=C(d);if(c.support!=='full'&&!m.has(c.name)){const set=f.split('.')[0];per[set]=(per[set]||0)+1;m.set(c.name,{name:c.name,set,id:d.id,support:c.support,manual:M(c),faces:d.faces.map(x=>({name:x.name,type:x.type,civ:x.civilization,cost:x.cost,power:x.power,race:x.race,abilities:x.abilities}))})}}
const a=[...m.values()].sort((x,y)=>(x.manual[0]??'').localeCompare(y.manual[0]??'','ja'));const K=+process.argv[2],n=Math.ceil(a.length/K);
for(let i=0;i<K;i++)fs.writeFileSync(process.argv[3]+'/rest'+(i+1)+'.json',JSON.stringify(a.slice(i*n,(i+1)*n),null,1));
console.log(a.length,a.reduce((x,y)=>x+y.manual.length,0),JSON.stringify(per));await s.close()
