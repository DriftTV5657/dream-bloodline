import {raceLabel,isMajor} from "./model.mjs";
import {themeFor} from "./event-themes.mjs";
// Narration only describes entry facts, scene transitions and verified results.
const pick=(list,r)=>list[((Number.isInteger(r.week)?r.week:0)+(Number.isInteger(r.popularity)?r.popularity:0))%list.length];
export function raceNarration(r,phase,{horse="",mode="impact",speed=1,enabled=true}={}){
 if(!r||!enabled||speed>=8||mode==="simple")return "";
 const name=horse||"この馬",label=raceLabel(r),theme=themeFor(r);
 if(phase==="intro")return theme?theme.line+"。"+label+"。":"";
 if(phase==="start")return label+"、"+(Number.isInteger(r.fieldSize)?r.fieldSize+"頭が":"各馬が")+"スタート。";
 if(phase==="stretch")return pick(["最後の直線、ゴールへ向かいます。","さあ、最後の直線です。","直線の攻防、まもなくゴール。"],r);
 if(phase==="result"){
  if(r.finish===1){
   const top=["G1","Jpn1"].includes(r.grade);
   const gap=r.finishGapSeconds;
   if(Number.isFinite(gap)&&gap>=.01&&gap<=.05)return name+"、僅差を制して優勝！";
   if(r.popularity>=8)return name+"、"+r.popularity+"番人気からの勝利！";
   if(top&&r.international)return name+"、海外G1制覇！";
   return name+"、"+(isMajor(r)?label+"制覇！":"先頭でゴールイン！")+"");
  }
  if(r.finish===2&&Number.isFinite(r.marginSeconds)&&r.marginSeconds>=.01&&r.marginSeconds<=.05)return name+"、わずかな差で2着。";
  return name+"、"+r.finish+"着でゴール。";
 }
 return "";
}
export function milestoneNarration(frame,horse,{enabled=true,speed=1,mode="impact"}={}){
 if(!enabled||speed>=8||mode==="simple")return "";
 const lines={"PHOTO CONFIRMED":"写真判定の末、勝利が確定！","CROWN FINALE":"三つの冠、忘れられない軌跡。","FIRST G1":"初めてのG1級制覇。","BLOODLINE AWAKENING":"受け継いだ血統が、今、花開く。","EXCEPTIONAL TALENT":"規格外の才能、新たな伝説へ。","TRIPLE CROWN":"三冠達成！","WORLD CHAMPION":"世界の頂点へ。"};
 return Object.hasOwn(lines,frame?.tag)?(horse?horse+"、":"")+lines[frame.tag]:"";
}
