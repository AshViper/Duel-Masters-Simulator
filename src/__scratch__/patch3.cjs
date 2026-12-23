const fs=require('fs');
const rw=(f,fn)=>{let s=fs.readFileSync(f,'utf8');const c=s.includes('\r\n');s=fn(s.replace(/\r\n/g,'\n'));fs.writeFileSync(f,c?s.replace(/\n/g,'\r\n'):s)};
const one=(s,a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+' '+a);return s.replace(a,()=>b)};
rw('src/core/cards/types.ts',s=>one(s,"| 'seal' | 'hyperspatial' | 'drawn';","| 'seal' | 'hyperspatial';\n  /** zone の代わりに、このターンに引いた枚数を数える */\n  drawnThisTurn?: boolean;"));
rw('src/core/engine/queries.ts',s=>one(s,"if (q.zone === 'drawn')","if (q.drawnThisTurn)"));
rw('src/core/engine/engine.ts',s=>{
 const block="    // 「名前が異なる〜」：同じ名前は選んだ順に1枚だけ\n    if (spec.filter?.distinctNames) {\n      const seen = new Set<string>();\n      chosen = chosen.filter((iid) => !seen.has(def(s, this.reg, iid).name) && !!seen.add(def(s, this.reg, iid).name));\n    }\n";
 s=one(s,block,'');
 const i=s.indexOf('private withTargets(');const j=s.indexOf('    // 「コストの合計がN以下になるように」：選んだ順に',i);
 s=s.slice(0,j)+block+s.slice(j);
 s=one(s,"  toShield:","  selfToMana: 'このクリーチャーをマナゾーンに置く',\n  toShield:");
 return s;});
