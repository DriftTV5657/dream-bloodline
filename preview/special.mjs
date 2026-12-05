import {isMajor,raceLabel} from "./model.mjs";
const top=r=>["G1","Jpn1"].includes(r.grade);
const series=[["classic-1","classic-2","classic-3"],["filly-1","filly-2","filly-3"],["spring-1","spring-2","spring-3"],["autumn-1","autumn-2","autumn-3"],["dirt-1","dirt-2","dirt-3"]];
// Photo-finish is an illustration of the simulated 1st/2nd time difference, not a real photograph.
export function finishGap(r){
 const gap=r.finishGapSeconds??(r.finish===2?r.marginSeconds:null);
 return [1,2].includes(r.finish)&&Number.isFinite(gap)&&gap>=.01&&gap<=.05?gap:null;
}
export function photoFrame(r){
 const gap=finishGap(r);
 return gap===null||!isMajor(r)?null:{tag:"PHOTO FINISH",title:"写真判定",detail:"1着・2着のタイム差 "+gap.toFixed(2)+"秒｜シミュレーション判定",cls:"major photo",ms:2000,cue:"heartbeat",art:"photo"};
}
export function specialVictory(r,{history=[],foal={},sire={},dam={},mode="impact",speed=1,enabled=true}={}){
 if(!enabled||speed===8||mode==="simple"||r.finish!==1||!top(r))return [];
 const prior=history.filter(x=>x.week<r.week),previousTop=prior.some(x=>top(x)&&x.finish===1);
 const parentHistory=[sire,dam].filter(p=>Array.isArray(p.history)&&p.history.length&&r.eventId&&p.history.some(x=>x.eventId===r.eventId)&&!p.history.some(x=>x.eventId===r.eventId&&x.finish===1));
 const frame=(tag,title,detail,art,cue="champion")=>({tag,title,detail,art,cue,cls:"major elite victory special "+art,ms:2300});
 const out=[];
 if(!previousTop)out.push(frame("FIRST G1","初G1級制覇",raceLabel(r)+"｜新たな歴史の始まり","first"));
 if(parentHistory.length)out.push(frame("BLOODLINE AWAKENING","血統覚醒",parentHistory.map(p=>p.name).join("・")+"の届かなかった夢を継いで","awakening","bloodline"));
 if(foal.mutation==="exceptional"&&!previousTop)out.push(frame("EXCEPTIONAL TALENT","規格外の才能","新たな伝説の始まり","legend"));
 if(series.some(ids=>ids.includes(r.eventId)&&ids.every(id=>id===r.eventId||prior.some(x=>x.age===r.age&&x.eventId===id&&x.finish===1&&top(x)))))out.push(frame("TRIPLE CROWN","三冠達成","同一年齢の三冠をすべて制覇","three-crowns"));
 if(r.international&&r.grade==="G1")out.push(frame("WORLD CHAMPION","世界の頂点",raceLabel(r)+"｜"+(r.region??"海外"),"world-victory"));
 return out;
}
