import {isMajor,raceLabel} from "./model.mjs";
import {themeFor} from "./event-themes.mjs";
export const MODES=Object.freeze({impact:"インパクト",standard:"競馬中継",dramatic:"ドラマチック",simple:"シンプル"});
const topGrade=r=>["G1","Jpn1"].includes(r.grade);
const tierOf=r=>topGrade(r)?"elite":r.grade.endsWith("2")?"silver":"bronze";
// Pure presentation: no simulation RNG, no altered outcomes, no predictive winner cues.
export function racePresentation(r,{enabled=true,speed=1,mode="impact",sire="",dam="",horse=""}={}){
 if(!enabled||speed===8||mode==="simple")return [];
 if(!isMajor(r))return everydayFrames(r,{horse,mode});
 const top=topGrade(r),tier=tierOf(r),mid=tier==="silver",label=raceLabel(r);
 const length=top?1:mid?.72:.5;
 const frame=(tag,title,detail,cls,ms,cue,art="none",extra={})=>({tag,title,detail,cls:"major "+tier+" "+cls,ms:Math.round(ms*length),cue,art,...extra});
 const entry=r.popularity+"番人気｜"+(r.surface==="turf"?"芝":"ダート")+" "+r.distance+"m";
 const f=[],theme=themeFor(r),variant=((r.week??0)*13+(r.popularity??0)*7+(r.distance??0))%4;
 if(mode!=="standard")f.push(frame("DREAM BLOODLINE","その夢の先へ。","", "blackout",1050,"silence","none"));
 f.push(frame(mode==="standard"?"RACE PREVIEW":"NEXT RACE",mode==="standard"?label:"次回予告",label+"｜"+r.grade+(theme?"｜"+theme.line:""),"teaser",1900,"intro","crest"));
 if((top||mode==="dramatic")&&sire&&dam&&mode!=="standard")f.push(frame("BLOODLINE","受け継がれた夢",sire+" × "+dam,"bloodline",1800,"bloodline","pedigree"));
 f.push(frame(r.grade+"｜出走",label,entry,"cutin",1800,"start","gate"));
 f.push(frame("RACE ON","レーススタート",horse||"各馬スタート","racing",1900,"gallop","gallop"));
 if(mode!=="standard"&&top)f.push(frame("FOCUS","勝負の舞台へ",horse||label,"focus",1500,"focus","portrait"));
 f.push(frame("FINAL STRETCH","最後の直線", "夢のゴールへ――","stretch",1700,"stretch","stretch"));
 if(mode!=="standard"){
 const variants=[["騎手カットイン","追い出しの瞬間","focus","portrait"],["ライバルとの攻防","ここからが勝負！","duel","gallop"],["直線の勝負","ゴールまであとわずか！","charge","stretch"],["実況カットイン","さあ、どうなる！？","announce","portrait"]];
 const [tag,title,cls,art]=variants[variant];
 f.push(frame(tag,title,horse||label,cls,1250,"charge",art));
 if(top)f.push(frame("残り200m","最後の勝負！！","ゴールへ向かう各馬","charge heat-gold",1250,"charge","stretch"));
 }
 if(mode!=="standard"&&top)f.push(frame("FINISH","ゴールの瞬間","スローモーション演出｜着順発表へ","heartbeat slow-finish",1900,"heartbeat","finish"));
 f.push(frame("RESULT","結果発表",mode==="standard"?"着順を発表します":"PUSHで着順を表示（自動でも進行）","reveal-ready",1750,"push","crest",{push:mode!=="standard"}));
 return f;
}
// The engine records gap to the immediately preceding finisher, not a full photo finish.
// A small second-place gap may be described as a close second. Winner margin is unknown.
export function victoryPresentation(r,{mode="impact",history=[]}={}){
 if(r.finish!==1||!isMajor(r)||mode==="simple")return null;
 const top=topGrade(r),series=[["classic-1","classic-2","classic-3"],["filly-1","filly-2","filly-3"],["spring-1","spring-2","spring-3"],["autumn-1","autumn-2","autumn-3"],["dirt-1","dirt-2","dirt-3"]];
 const crown=series.some(ids=>ids.includes(r.eventId)&&ids.every(id=>id===r.eventId||history.some(x=>x.age===r.age&&x.week<r.week&&x.eventId===id&&x.finish===1)));
 const title=crown?"三冠達成":r.international&&top?"世界の頂点":top?r.grade+" 制覇":"重賞制覇";
 return {tag:top?"CHAMPION":"WINNER",title,detail:raceLabel(r)+"｜"+r.popularity+"番人気",cls:"major win "+tierOf(r)+" victory"+(crown?" crown":r.international&&top?" world":""),cue:top?"champion":"win",art:crown?"crowns":r.international&&top?"world":"trophy"};
}
export function resultDelay(r,speed,enabled,mode="impact"){return speed===8?500:enabled&&mode!=="simple"?(isMajor(r)?(topGrade(r)?3200:2300):r.finish===1?1800:1350):650;}

// Short, distinct broadcast sequence for every ordinary race, independent of finish.
export function everydayFrames(r,{horse="",mode="impact"}={}){
 const frame=(tag,title,detail,cls,ms,cue,art)=>({tag,title,detail,cls:"everyday "+cls,ms,cue,art});
 return [frame("GATE OPEN",raceLabel(r),(r.age??"")+"歳 "+(r.month??"")+"月｜"+(r.surface==="dirt"?"ダート":"芝")+" "+r.distance+"m｜"+r.popularity+"番人気","entry",850,"start","gate"),frame("RACE ON","発走！",horse||"各馬スタート","racing",750,"gallop","gallop"),frame("FINAL STRETCH","最後の直線","ゴールまであとわずか","stretch",900,"stretch","stretch")];
}
export function liveRaceTotals(history){const wins=history.filter(r=>r.finish===1);return {starts:history.length,wins:wins.length,g1:wins.filter(r=>["G1","Jpn1"].includes(r.grade)).length,g2:wins.filter(r=>["G2","Jpn2"].includes(r.grade)).length,g3:wins.filter(r=>["G3","Jpn3"].includes(r.grade)).length};}
