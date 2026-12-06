// Pairing presentation only; no changes to the genetics model or stored records.
import {gameCompatibility} from "./registry-match.mjs";
const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
export const aptitudeGrade=v=>v>=85?"◎":v>=70?"○":v>=50?"△":"×";
export const distanceFit=(distance,stamina,target)=>Math.round(clamp(100-Math.abs(target-distance)/(6+stamina*.075),5,100));
export function pairingReport(s,d,lookup){
 const c=gameCompatibility(s,d),avg=k=>(s.traits[k]+d.traits[k])/2;
 // Power is the wet-ground input in the current race engine. These scores are illustrative, not observed history.
 const wet=Math.round(clamp(50+(avg("power")-50)*.8));
 const wetTurf=Math.round(clamp(c.turf*.6+wet*.4)),wetDirt=Math.round(clamp(c.dirt*.6+wet*.4));
 const distanceRows=[["短距離 1200m",1200],["マイル 1600m",1600],["中距離 2000m",2000],["長距離 3000m",3000]].map(([label,target])=>[label,distanceFit(c.distance,avg("stamina"),target)]);
 const fitting=Array.from({length:13},(_,i)=>1000+i*200).filter(v=>distanceFit(c.distance,avg("stamina"),v)>=70);
 const scan=root=>{const paths=new Map();let known=0;
  function walk(id,g,path){if(!id||g>5||path.includes(id))return;
   const h=lookup(id);if(!h)return;
   known++;const a=paths.get(id)??[];a.push({g,path:[...path,id]});paths.set(id,a);
   if(g<5){walk(h.sireId,g+1,[...path,id]);walk(h.damId,g+1,[...path,id]);}
  }
  walk(root,1,[]);return {paths,known};
 };
 const a=scan(s.id),b=scan(d.id),crosses=[];
 let coefficient=0;
 for(const [id,aa] of a.paths){const bb=b.paths.get(id);if(!bb)continue;let contribution=0;const pairs=new Map();
  for(const x of aa)for(const y of bb){const key=x.g+"×"+y.g;pairs.set(key,(pairs.get(key)??0)+1);
   if(x.path.slice(0,-1).some(z=>y.path.slice(0,-1).includes(z)))continue;
   contribution+=2**(-(x.g+y.g-1));
  }
  coefficient+=contribution;crosses.push({id,name:lookup(id)?.name??id,pairs:[...pairs.entries()],contribution});
 }
 crosses.sort((x,y)=>y.contribution-x.contribution||x.name.localeCompare(y.name,"ja"));
 coefficient=clamp(coefficient,0,1);const known=a.known+b.known,coverage=Math.round(known/62*100);
 return {...c,aptitudes:[["芝",c.turf],["ダート",c.dirt],["道悪（芝）",wetTurf],["道悪（ダート）",wetDirt],...distanceRows],distanceRange:fitting.length?fitting[0]+"〜"+fitting.at(-1)+"m":c.distance+"m前後",traits:[["スピード","speed"],["スタミナ","stamina"],["パワー","power"],["体質","durability"],["気性","temperament"]].map(([label,key])=>({label,sire:Math.round(s.traits[key]),dam:Math.round(d.traits[key]),mean:Math.round(avg(key))})),known,coverage,coefficient,risk:Math.round(clamp(coefficient*400)),crosses};
}
