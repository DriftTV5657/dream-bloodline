import {isMajor,raceLabel} from "./model.mjs";
import {themeFor} from "./event-themes.mjs";
export const MODES=Object.freeze({impact:"インパクト",standard:"競馬中継",dramatic:"ドラマチック",simple:"シンプル"});
const topGrade=r=>["G1","Jpn1"].includes(r.grade);
const tierOf=r=>topGrade(r)?"elite":r.grade.endsWith("2")?"silver":"bronze";
// All timing and variants are presentation-only; never sample the career RNG.
export function previewTheme(r,history=[]){
 const prior=history.filter(x=>x.week<r.week),same=prior.filter(x=>x.eventId&&x.eventId===r.eventId);
 if(r.international)return ["世界への挑戦","海を越え、新しい舞台へ。"];
 if(/^(classic|filly|dirt)-[123]$/.test(r.eventId??""))return ["三冠への挑戦","世代の頂点を目指して。"];
 if(same.length)return ["宿命の再戦","再び、あの舞台へ。"];
 if(prior.length&&r.week-prior.at(-1).week>=12)return ["復活の舞台","休養を経て、再び競馬場へ。"];
 if(topGrade(r)&&!prior.some(x=>topGrade(x)&&x.finish===1))return ["悲願の初制覇","まだ見ぬ栄冠へ。"];
 const themes=[["王道への挑戦","この一戦に夢を託す。"],["世代最強決定戦","栄光の舞台が幕を開ける。"],["親の夢の続きを","受け継いだ血統、その先へ。"]];
 return themes[Math.abs((r.week??0)+(r.distance??0))%themes.length];
}
export function racePresentation(r,{enabled=true,speed=1,mode="impact",sire="",dam="",horse="",jockey="",history=[]}={}){
 if(!enabled||speed===8||mode==="simple")return [];
 if(!isMajor(r))return everydayFrames(r,{horse,mode});
 const top=topGrade(r),tier=tierOf(r),label=raceLabel(r),factor=top?1:tier==="silver"?.72:.54;
 const f=(tag,title,detail,cls,ms,cue,art="none",extra={})=>({tag,title,detail,cls:"major "+tier+" "+cls,ms:Math.round(ms*factor),cue,art,...extra});
 const out=[],theme=previewTheme(r,history),variant=Math.abs((r.week??0)*13+(r.popularity??0)*7+(r.distance??0))%4;
 if(mode!=="standard"){
 out.push(f("NEXT RACE",theme[0],"―― 運命のゲートが、今、開く。","blackout",2800,"preview-dark"));
 out.push(f("次回予告",label,(themeFor(r)?.line?themeFor(r).line+"。 ":"")+theme[1]+" その瞬間を、見逃すな。","teaser heat-blue",4600,"intro","crest"));
 if(sire&&dam&&(top||variant===0))out.push(f("BLOODLINE","受け継がれた夢",sire+" × "+dam,"bloodline",3400,"bloodline","pedigree"));
 }
 out.push(f("出走情報",label,r.grade+"｜"+r.popularity+"番人気","entry",3700,"entry","gate"));
 out.push(f("GATE OPEN","ゲートオープン","各馬一斉にスタート","cutin",2500,"start","gate"));
 out.push(f("RACE ON","レーススタート",horse||"各馬スタート","racing",3600,"gallop","gallop"));
 out.push(f("道中","レースは続く","ゴールへ向かう各馬","racing",3600,"gallop","gallop"));
 if(mode!=="standard")out.push(f("CUT IN",["騎手カットイン","産駒カットイン","勝負の舞台","血統の夢"][variant],variant===0&&jockey?jockey+" × "+horse:horse||label,"focus heat-green",3300,"focus","portrait"));
 out.push(f("FINAL CORNER","最終コーナー","最後の直線へ","racing",3200,"gallop","gallop"));
 out.push(f("FINAL STRETCH","最後の直線！","各馬、一斉にスパート！","stretch",4200,"stretch","stretch"));
 if(mode!=="standard"){
 out.push(f("残り400m","ここが勝負だ！","最後の直線・観戦イメージ","charge heat-red",3400,"red-rise","stretch"));
 if(top||variant%2===0)out.push(f("残り200m","譲れない一戦！","最後の攻防・観戦イメージ","charge heat-gold",3200,"gold-rise","stretch"));
 out.push(f("残り100m","最後のひと伸び！","ゴール目前・観戦イメージ","duel heat-red",2600,"charge","stretch"));
 }
 out.push(f("FINISH","ゴールの瞬間","着順発表へ",mode!=="standard"&&top?"heartbeat slow-finish":"heartbeat",mode!=="standard"&&top?1900:3000,"heartbeat","finish"));
 out.push(f("RESULT","着順発表",mode==="standard"?"着順を発表します":"PUSHで表示（自動進行あり）","reveal-ready",3500,"push","crest",{push:mode!=="standard"}));
 return out;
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
export function resultDelay(r,speed,enabled,mode="impact"){return speed===8?500:enabled&&mode!=="simple"?(isMajor(r)?(topGrade(r)?4000:3000):r.finish===1?2600:2100):650;}

// Short, distinct broadcast sequence for every ordinary race, independent of finish.
export function everydayFrames(r,{horse="",mode="impact"}={}){
 const f=(tag,title,detail,cls,ms,cue,art)=>({tag,title,detail,cls:"everyday "+cls,ms,cue,art});
 return [f("出走情報",raceLabel(r),r.age+"歳 "+r.month+"月｜"+r.popularity+"番人気","entry",2200,"entry","gate"),
 f("GATE OPEN","ゲートオープン","各馬スタート","entry",1400,"start","gate"),
 f("RACE ON","発走！",horse||"各馬スタート","racing",1700,"gallop","gallop"),
 f("道中","レースは続く","各馬ゴールへ","racing",1800,"gallop","gallop"),
 f("FINAL CORNER","最終コーナー","最後の直線へ","racing",1500,"gallop","gallop"),
 f("FINAL STRETCH","最後の直線！","各馬、最後の勝負へ！","stretch",3000,"stretch","stretch"),
 f("FINISH","ゴール！","着順発表へ","finish",1300,"finish","finish")];
}
export function liveRaceTotals(history){const wins=history.filter(r=>r.finish===1);return {starts:history.length,wins:wins.length,g1:wins.filter(r=>["G1","Jpn1"].includes(r.grade)).length,g2:wins.filter(r=>["G2","Jpn2"].includes(r.grade)).length,g3:wins.filter(r=>["G3","Jpn3"].includes(r.grade)).length};}
