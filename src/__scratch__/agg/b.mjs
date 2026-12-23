import {createServer} from 'vite';import fs from 'fs';
const s=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',logLevel:'silent'});
const {convertOfficialCard:C}=await s.ssrLoadModule('/src/core/cards/officialConvert.ts');const {manualLines:M}=await s.ssrLoadModule('/src/ui/components/CardDetail.tsx');
const out=[];for(const f of fs.readdirSync('design/official-cache')){for(const d of Object.values(JSON.parse(fs.readFileSync('design/official-cache/'+f,'utf8')).cards)){const c=C(d);if(c.support!=='full'){const l=M(c);out.push({id:d.id,name:c.name,line:l[0],faces:d.faces.map(x=>({name:x.name,type:x.type,civ:x.civilization,cost:x.cost,power:x.power,race:x.race,abilities:x.abilities}))})}}}
console.log(out.length, out.filter(x=>!x.line).length);await s.close()