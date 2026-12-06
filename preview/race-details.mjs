import {GOING_LABELS} from "../engine/race-conditions.mjs";
import {estimateSectionals,estimateOdds} from "./race-metrics.mjs";
// Display only values actually calculated by the new engine.
const names={escape:"逃げ",front:"先行",stalk:"差し",close:"追込",fast:"ハイペース",medium:"平均ペース",slow:"スローペース"};
const num=(v,suffix="",digits=null)=>Number.isFinite(v)?(digits===null?String(v):v.toFixed(digits))+suffix:"不明";
import {virtualJockeyName} from "./jockey-casting.mjs?v=local02";
export function raceDetailRows(r,jockey=virtualJockeyName(r)){
 const odds=estimateOdds(r.popularity,r.fieldSize),laps=estimateSectionals(r);
 return [["単勝参考オッズ（人気から推定）",odds===null?"不明":odds.toFixed(1)+"倍"],["個体の推定区間タイム",laps.length?laps.map(x=>x.distance+"m "+x.seconds.toFixed(2)+"秒").join(" / "):"不明"],["所属",r.registry??"不明"],["競馬場",r.venue&&r.venue!=="地方"?r.venue:"記録なし（旧版）"],["馬場状態",GOING_LABELS[r.going]??"記録なし（旧版）"],["条件",(r.surface==="turf"?"芝":r.surface==="dirt"?"ダート":"不明")+" "+num(r.distance,"m")],["出走頭数",num(r.fieldSize,"頭")],["馬番",num(r.gate,"番")],["人気",num(r.popularity,"人気")],["着順",num(r.finish,"着")],["走破タイム",num(r.time,"秒",2)],["上がり3F",num(r.last3F,"秒",1)],["着差",r.finish===1?num(r.finishGapSeconds,"秒（2着との差）",2):num(r.marginSeconds,"秒（直前着順との差）",2)],["脚質",names[r.style]??"不明"],["ペース",names[r.pace]??"不明"],["騎手",jockey]];
}
