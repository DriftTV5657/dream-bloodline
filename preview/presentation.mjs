import {isMajor,raceLabel} from "./model.mjs";
// Presentation only: no RNG, mutation, or race-engine calls. Preview text never depends on finish.
export function racePresentation(r,{enabled=true,speed=1}={}){
 if(!enabled||speed===8||!isMajor(r))return [];
 const top=["G1","Jpn1"].includes(r.grade),tier=top?"elite":r.grade.endsWith("2")?"silver":"bronze";
 return [
 {tag:"NEXT RACE",title:"次回予告",detail:raceLabel(r)+"｜"+r.grade,cls:"major "+tier+" teaser",ms:650,cue:"intro"},
 {tag:r.grade+"｜出走",title:raceLabel(r),detail:r.surface==="turf"?"芝 "+r.distance+"m｜"+r.popularity+"番人気":"ダート "+r.distance+"m｜"+r.popularity+"番人気",cls:"major "+tier+" cutin",ms:850,cue:"start"},
 {tag:"FINAL STRETCH",title:"最後の直線",detail:"夢のゴールへ――",cls:"major "+tier+" stretch",ms:950,cue:"stretch"},
 {tag:"RESULT",title:"結果発表",detail:"PUSHで着順を確認",cls:"major "+tier+" reveal-ready",ms:1250,cue:"push",push:true}
 ];
}
export function victoryPresentation(r){
 if(r.finish!==1||!isMajor(r))return null;
 const top=["G1","Jpn1"].includes(r.grade);
 return {tag:top?"CHAMPION":"WINNER",title:top?r.grade+" 制覇":"重賞制覇",detail:raceLabel(r)+"｜"+r.popularity+"番人気",cls:top?"major win elite victory":"major win victory",cue:top?"champion":"win"};
}
export function resultDelay(r,speed,enabled){return speed===8?500:enabled&&isMajor(r)?1800:650;}
