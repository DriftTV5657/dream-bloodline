// Fictional game genetics. Fame and actual race results are not genetic inputs.
export const TRAITS=Object.freeze(["speed","stamina","power","durability","temperament","turf","dirt"]);
const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
const growth=["early","earlyNormal","lateNormal","late"];
export function seededRandom(seed){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw new Error("invalid seed");
 let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};
}
export function pedigreeCrosses(sireId,damId,lookup,depth=5){
 if(!Number.isInteger(depth)||depth<1||depth>8||!sireId||!damId||sireId===damId)throw new Error("invalid pedigree");
 function scan(root){const map=new Map();let unknown=0;
 function visit(id,g,path){if(g>depth)return;if(!id){unknown++;return;}if(path.has(id))throw new Error("pedigree cycle");
 const a=map.get(id)??[];a.push(g);map.set(id,a);
 if(g===depth)return;const h=lookup(id);if(!h){unknown++;return;}
 const next=new Set(path);next.add(id);visit(h.sireId,g+1,next);visit(h.damId,g+1,next);}
 visit(root,1,new Set());return {map,unknown};}
 const s=scan(sireId),d=scan(damId),crosses=[];
 for(const [id,sg] of s.map)if(d.map.has(id))crosses.push({id,sireGenerations:sg,damGenerations:d.map.get(id)});
 // Heuristic shared-ancestor exposure, not Wright's coefficient or a medical probability.
 const exposure=crosses.reduce((sum,c)=>sum+c.sireGenerations.reduce((n,a)=>n+c.damGenerations.reduce((m,b)=>m+2**(-(a+b-1)),0),0),0);
 return {crosses,exposure:Math.min(1,exposure),incomplete:s.unknown+d.unknown>0};
}
export function breed(sire,dam,{seed,lookup=()=>null}={}){
 if(sire.sex!=="M"||dam.sex!=="F"||!sire.id||!dam.id||sire.id===dam.id)throw new Error("invalid parents");
 const rng=seededRandom(seed);
 const pedigree=pedigreeCrosses(sire.id,dam.id,id=>id===sire.id?sire:id===dam.id?dam:lookup(id));
 const draw=rng(),mutation=draw<.001?"exceptional":draw<.015?"positive":draw>.985?"negative":"none";
 const traits={};
 for(const t of TRAITS){
 const a=sire.traits?.[t],b=dam.traits?.[t];
 if(![a,b].every(x=>Number.isFinite(x)&&x>=0&&x<=100))throw new Error("invalid trait "+t);
 const mean=(a+b)/2, inherited=mean*.85+50*.15+(rng()+rng()+rng()-1.5)*26;
 let value=inherited;
 if(mutation==="positive")value+=12+rng()*13;
 if(mutation==="exceptional"&&["speed","stamina","power"].includes(t))value=Math.max(value+25,88+rng()*12);
 // Exceptional athletes also express at least one viable surface aptitude.
 if(mutation==="exceptional"&&t===(sire.traits.turf+dam.traits.turf>=sire.traits.dirt+dam.traits.dirt?"turf":"dirt"))value=Math.max(value,80+rng()*20);
 if(mutation==="negative")value-=10+rng()*15;
 if(t==="durability")value-=pedigree.exposure*30;
 traits[t]=Math.round(clamp(value)*10)/10;
 }
 const inheritedGrowth=rng()<.5?sire.growthType:dam.growthType;
 const growthType=growth.includes(inheritedGrowth)&&rng()<.8?inheritedGrowth:growth[Math.floor(rng()*growth.length)];
 return {sireId:sire.id,damId:dam.id,sex:rng()<.5?"M":"F",traits,durability:traits.durability,growthType,mutation,pedigree,seed};
}
