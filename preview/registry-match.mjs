// Game-only pairing hints. No historical ability estimates, medical risk, or career prediction.
export const GOALS=Object.freeze({balanced:"バランス",turf:"芝",dirt:"ダート",sprint:"短距離",mile:"マイル",middle:"中距離",long:"長距離"});
const distanceTargets={sprint:1200,mile:1600,middle:2200,long:3000};
const clamp=x=>Math.max(0,Math.min(100,x));
const round=x=>Math.round(x);
export function gameCompatibility(s,d,goal="balanced"){
 if(s?.sex!=="M"||d?.sex!=="F"||!Object.hasOwn(GOALS,goal))throw Error("不正な配合条件");
 const average=k=>(s.traits[k]+d.traits[k])/2;
 const turf=round(average("turf")),dirt=round(average("dirt")),distance=Math.round((s.optimalDistance+d.optimalDistance)/200)*100;
 const base=(average("speed")+average("stamina")+average("power")+average("durability")+average("temperament"))/5;
 const fit=goal==="turf"?turf:goal==="dirt"?dirt:Object.hasOwn(distanceTargets,goal)?clamp(100-Math.abs(distance-distanceTargets[goal])/15):Math.max(turf,dirt);
 const alignment=clamp(100-Math.abs(s.optimalDistance-d.optimalDistance)/20);
 const score=round(clamp(base*.45+fit*.40+alignment*.15));
 return {score,turf,dirt,distance,alignment:round(alignment),surface:turf-dirt>=8?"芝寄り":dirt-turf>=8?"ダート寄り":"両対応候補",goal,origin:"fictional_game_balance"};
}
export function recommendPartners(registry,side,anchorId,{goal="balanced",limit=10}={}){
 if(!["sire","dam"].includes(side)||!Number.isInteger(limit)||limit<1||limit>30||!Object.hasOwn(GOALS,goal))throw Error("不正なおすすめ条件");
 const anchor=registry.lookup(anchorId),sex=side==="sire"?"M":"F";
 if(anchor?.sex!==sex)throw Error("固定する親馬を選択してください");
 const rows=registry.search(sex==="M"?"F":"M").map(h=>{
 const other=registry.lookup(h.id),s=sex==="M"?anchor:other,d=sex==="M"?other:anchor;
 return {id:h.id,name:h.name,provenance:h.provenance,...gameCompatibility(s,d,goal)};
 });
 // Rank game profiles only. Unknown ancestry is not treated as a genetic advantage.
 rows.sort((a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0));
 return {total:rows.length,rows:rows.slice(0,limit).map(r=>{const s=sex==="M"?anchorId:r.id,d=sex==="M"?r.id:anchorId,p=registry.pedigree(s,d);return {...r,known:p.known,possible:p.possible,commonCount:p.common.length};})};
}
export function randomPair(registry,rng=Math.random){
 const m=registry.search("M"),f=registry.search("F");
 if(!m.length||!f.length)throw Error("配合候補がありません");
 return {sire:m[Math.floor(rng()*m.length)].id,dam:f[Math.floor(rng()*f.length)].id};
}
