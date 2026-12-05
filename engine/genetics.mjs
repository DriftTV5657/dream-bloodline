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
// Game probabilities are independent of fame, parent names and real-world results.
export const MUTATION_RATES=Object.freeze({exceptional:.001,positive:.014,negative:.015});
export function mixSeed(seed){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error("invalid seed");
 let x=seed>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0;
}
const round=x=>Math.round(clamp(x)*10)/10;
export function distanceFromTraits(t){return Math.round(clamp(1800+(t.stamina-t.speed)*18+(t.stamina-50)*12,1000,3400)/100)*100;}
export function breed(sire,dam,{seed,lookup=()=>null}={}){
 if(sire.sex!=="M"||dam.sex!=="F"||!sire.id||!dam.id||sire.id===dam.id)throw Error("invalid parents");
 const rng=seededRandom(mixSeed(seed));
 const pedigree=pedigreeCrosses(sire.id,dam.id,id=>id===sire.id?sire:id===dam.id?dam:lookup(id));
 const draw=rng(),mutation=draw<MUTATION_RATES.exceptional?"exceptional":draw<MUTATION_RATES.exceptional+MUTATION_RATES.positive?"positive":draw>1-MUTATION_RATES.negative?"negative":"none";
 const normal=()=>rng()+rng()+rng()-1.5;
 const shared=normal()*15;
 const distanceModes=[1200,1600,2000,2400,3000];
 const exceptionalDistance=distanceModes[Math.floor(rng()*distanceModes.length)];
 const preferredSurface=rng()<.8?(sire.traits.turf+dam.traits.turf>=sire.traits.dirt+dam.traits.dirt?"turf":"dirt"):(rng()<.5?"turf":"dirt");
 const traits={};
 for(const t of TRAITS){
 const a=sire.traits?.[t],b=dam.traits?.[t];
 if(![a,b].every(x=>Number.isFinite(x)&&x>=0&&x<=100))throw Error("invalid trait "+t);
 const weight=.25+rng()*.5,mean=a*weight+b*(1-weight);
 let value=mean*.85+50*.15+normal()*26+(["speed","stamina","power"].includes(t)?shared:shared*.3);
 if(mutation==="positive")value+=12+rng()*13;
 if(mutation==="negative")value-=10+rng()*15;
 if(mutation==="exceptional"){
  if(t==="speed")value=Math.max(value+25,92+rng()*8);
  if(t==="power")value=Math.max(value+20,84+rng()*16);
  if(t==="stamina")value=clamp((exceptionalDistance-1000)/26+28+normal()*14,38,100);
  if(t==="temperament")value=Math.max(value,68+rng()*25);
  if(t===preferredSurface)value=Math.max(value,88+rng()*12);
  if(t==="durability")value=Math.max(value,62+rng()*28);
 }
 if(t==="durability")value-=pedigree.exposure*30;
 traits[t]=round(value);
 }
 const parentDistance=p=>Number.isFinite(p.optimalDistance)?clamp(p.optimalDistance,1000,3400):distanceFromTraits(p.traits);
 const distance=mutation==="exceptional"?exceptionalDistance:Math.round(clamp((parentDistance(sire)+parentDistance(dam))*.3+distanceFromTraits(traits)*.4+normal()*500,1000,3400)/100)*100;
 const inheritedGrowth=rng()<.5?sire.growthType:dam.growthType;
 const growthType=growth.includes(inheritedGrowth)&&rng()<.8?inheritedGrowth:growth[Math.floor(rng()*growth.length)];
 return {sireId:sire.id,damId:dam.id,sex:rng()<.5?"M":"F",traits,durability:traits.durability,growthType,optimalDistance:distance,mutation,pedigree,seed,geneticsVersion:2};
}
