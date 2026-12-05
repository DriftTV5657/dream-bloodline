import assert from "node:assert/strict";
import {breed,TRAITS,distanceFromTraits,mixSeed} from "../engine/genetics.mjs";
import {recommendRoute} from "../engine/rotation.mjs";
const make=(id,sex,n)=>({id,sex,traits:Object.fromEntries(TRAITS.map(t=>[t,n])),growthType:"earlyNormal"});
const a=make("a","M",35),b=make("b","F",35),c=make("c","M",90),d=make("d","F",90);
const score=h=>(h.traits.speed+h.traits.power+h.traits.stamina)/3;
let sums=[0,0],rare=0,negative=0,exceptionalModes=new Set(),weakOutliers=0,eliteFailures=0;
for(let i=0;i<20000;i++){
 const seed=Math.imul(i+1,2654435761)>>>0;
 const weak=breed(a,b,{seed}),elite=breed(c,d,{seed});
 sums[0]+=score(weak);sums[1]+=score(elite);
 assert.equal(weak.mutation,elite.mutation);
 assert.ok(weak.optimalDistance>=1000&&weak.optimalDistance<=3400);
 if(weak.mutation==="exceptional"){rare++;exceptionalModes.add(weak.optimalDistance);if(score(weak)>75)weakOutliers++;}
 if(elite.mutation==="negative"){negative++;if(score(elite)<75)eliteFailures++;}
}
assert.ok(sums[1]/20000-sums[0]/20000>35);
assert.ok(rare>0&&weakOutliers>0&&exceptionalModes.size>=4);
assert.ok(negative>0&&eliteFailures>0);
assert.deepEqual(breed(a,b,{seed:123}),breed({...a,name:"famous",fame:100},{...b,name:"unknown",fame:0},{seed:123}));
assert.ok(distanceFromTraits({speed:90,stamina:35})<distanceFromTraits({speed:60,stamina:95}));
assert.equal(recommendRoute({registry:"JRA",observed:{dirt:80,distance:1800}},3),"dirtClassic");
assert.equal(recommendRoute({registry:"JRA",observed:{turf:80,distance:1200}},3),"sprint");
assert.throws(()=>mixSeed(-1));
console.log({weakMean:sums[0]/20000,eliteMean:sums[1]/20000,rare,negative,weakOutliers,eliteFailures,exceptionalModes:[...exceptionalModes]});
