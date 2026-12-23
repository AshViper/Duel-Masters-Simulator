const fs = require('fs'), path=require('path');
const dir='C:/Users/nagis/.claude/projects/F--Git-Duel-Masters-Simulator/';
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.jsonl')).map(f=>dir+f).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs);
let text='';
for (const f of files) { for (const l of fs.readFileSync(f,'utf8').split('\n')) {
  if (!l.includes('照宝闘の術') || !l.includes('ガジェロボ')) continue;
  let o; try{o=JSON.parse(l)}catch{continue}
  if(o.type!=='user') continue;
  const c=o.message?.content; const s=typeof c==='string'?c:(c||[]).map(x=>x.text||'').join('');
  if (s.includes('手動処理になっている')) { text=s; break; } }
  if(text) break; }
if(!text) throw new Error('nf');
text=text.replace(/\r\n/g,'\n');
const cards={};
for (const sec of text.split(/^### /m).slice(1)) {
  const m=sec.match(/^(.+?)（(dm:[^）]+)）\n(.+)\n```\n([\s\S]*?)\n```/); if(!m) continue;
  const [,name,id,info,body]=m;
  const join=a=>a.reduce((r,x)=>(/^[▶►]/.test(x)&&r.length?(r[r.length-1]+='\n'+x,r):(r.push(x),r)),[]);
  const lines=b=>join(b.split('\n').map(x=>x.trim()).filter(Boolean));
  const type=(info.match(/^(.+?)・(?=(?:光|水|闇|火|自然|無色|ゼロ)[\/・]|コスト)/)||[,info.split('・')[0]])[1];
  const race=(info.match(/・種族 (.+)$/)||[])[1]||'';
  const rest=info.slice(type.length).replace(/・種族 .+$/,'').split('・');
  const get=p=>{const x=rest.find(r=>r.startsWith(p));return x?x.slice(p.length):''};
  const faces=[{name,type,civ:rest[1],cost:get('コスト'),power:get('パワー'),race,abilities:lines(body)}];
  const tw=sec.match(/呪文側：(.+?)（コスト(\d+)・([^）]+)）\n```\n([\s\S]*?)\n```/);
  if(tw) faces.push({name:tw[1].replace(/「|」/g,''),cost:tw[2],civ:tw[3],type:'呪文',power:'',race:'',abilities:lines(tw[4])});
  cards[id]={id,faces};
}
fs.writeFileSync('src/core/cards/cards.sample30.cards.json', JSON.stringify(Object.values(cards)));
const sentences=[...text.matchAll(/^\d+\. (.+)〔(.+?)〕$/gm)].map(m=>({s:m[1],card:m[2]}));
fs.writeFileSync('src/__scratch__/sentences30.json', JSON.stringify(sentences));
console.log(Object.keys(cards).length, sentences.length);
