import {raceLabel,isMajor} from "./model.mjs";
import {finishGap} from "./special.mjs";
const top=r=>["G1","Jpn1"].includes(r.grade);
const crowns=[["classic-1","classic-2","classic-3"],["filly-1","filly-2","filly-3"],["spring-1","spring-2","spring-3"],["autumn-1","autumn-2","autumn-3"],["dirt-1","dirt-2","dirt-3"]];
export function finaleFrames(r,{history=[],milestones=[],mode="impact",speed=1,enabled=true}={}){
 if(!enabled||speed>=8||mode==="simple"||r.finish!==1)return [];
 if(!isMajor(r))return milestones.filter(f=>["DEBUT WIN","FIRST WIN","LAST RUN"].includes(f.tag));
 if(mode==="standard")return [...milestones];
 const out=[],gap=finishGap(r);
 if(gap!==null)out.push({tag:"PHOTO CONFIRMED",title:"僅差を制した！",detail:"写真判定確定｜1着・2着の差 "+gap.toFixed(2)+"秒",cls:"major victory special confirmed",art:"confirmed",cue:"confirmation",ms:1800});
 if(top(r))out.push({tag:"DREAM BLOODLINE",title:r.grade+" VICTORY",detail:raceLabel(r)+" 制覇",cls:"major elite victory special logo-reveal",art:"victory-logo",cue:"logo",ms:2100});
 out.push(...milestones);
 const series=top(r)&&crowns.find(ids=>ids.includes(r.eventId)&&ids.every(id=>id===r.eventId||history.some(x=>x.week<r.week&&x.age===r.age&&x.eventId===id&&x.finish===1&&top(x))));
 if(series&&milestones.some(f=>f.tag==="TRIPLE CROWN")){
 const legs=series.map(id=>id===r.eventId?r:history.find(x=>x.week<r.week&&x.age===r.age&&x.eventId===id&&x.finish===1&&top(x)));
 out.push({tag:"CROWN FINALE",title:"三冠の軌跡",detail:legs.map(x=>raceLabel(x)+" 1着").join(" ／ "),cls:"major elite victory special crown-finale",art:"crown-finale",cue:"finale",ms:3600});
 }
 return out;
}
// Bound the extra time spent waiting for the browser speech engine; never block playback.
export function speechGrace(speed){return speed===1?3500:speed===2?600:0;}
export function nextSpeechWait(remaining,pending){return pending&&remaining>0?Math.min(100,remaining):0;}
