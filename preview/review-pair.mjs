// Bounded sampling avoids allocating millions of pairs for large registries.
export function selectReviewPair(pool,recommended=false,random=Math.random){
 const sires=pool.filter(h=>h.sex==="M"),dams=pool.filter(h=>h.sex==="F");
 if(!sires.length||!dams.length)throw Error("父馬・母馬が必要です");
 const pick=a=>a[Math.floor(random()*a.length)];
 const sire=pick(sires);
 const suitable=recommended?dams.filter(d=>Math.abs(sire.optimalDistance-d.optimalDistance)<=500&&Math.max(Math.min(sire.traits.turf,d.traits.turf),Math.min(sire.traits.dirt,d.traits.dirt))>=70):[];
 return [sire,pick(suitable.length?suitable:dams)];
}
