import {raceLabel} from "./model.mjs";
const top=r=>["G1","Jpn1"].includes(r.grade);
const stamp=week=>(2+Math.floor(week/52))+"歳 "+(Math.floor(week%52*12/52)+1)+"月";
const reasons={stud:"種牡馬入り",breeding:"繁殖牝馬入り",decline:"能力の衰え",age:"年齢上限",injury:"故障","local-decline":"地方での衰え","local-no-win":"地方未勝利",soundness:"身体的な負担","no-win":"未勝利"};
const spellReasons={"growth-wait":"成長を待つため",fatigue:"疲労への配慮",summer:"夏季休養","injury-recovery":"故障後の復帰調整"};
// Pure read-only story layer. No future results influence race comments.
export function retirementNote(c){
 const history=c.history??[],wins=history.filter(r=>r.finish===1).length,g1=history.filter(r=>top(r)&&r.finish===1).length;
 const title=g1>=5?"名馬の軌跡":g1?"栄光の記憶":wins?"走り続けた日々":"走り抜いた日々";
 return {title,detail:history.length+"戦"+wins+"勝｜G1級 "+g1+"勝｜"+(reasons[c.retirementReason]??"競走生活終了"),message:"お疲れさま。"+(history.length?"一戦一戦が、この馬の物語です。":"競走生活を終え、新たな道へ。"),art:"birth",cue:"farewell"};
}
export function trainerComment(r,history){
 const past=history.filter(x=>x.week<r.week),first=past.length===0,firstWin=r.finish===1&&!past.some(x=>x.finish===1);
 if(firstWin)return "初勝利です。ここからも一歩ずつ進めていきます。";
 if(first)return "初出走を終えました。今回の経験を次につなげたいですね。";
 if(r.finish===1&&top(r))return "大きな舞台で結果を残せました。まずはレース後の状態を確認します。";
 if(r.finish<=3)return "上位に入れました。次走も状態を見ながら考えます。";
 if(r.finish>Math.ceil(r.fieldSize/2))return "今回は厳しい結果でした。条件や調整を見直したいですね。";
 return "今回の走りを振り返り、次走の方針を考えます。";
}
export function maturityMilestone(r,history){
 // First crossing of the existing maturity curve; not a promise of stronger results.
 return Number.isFinite(r.maturity)&&r.maturity>=.93&&!history.some(x=>x.week<r.week&&x.maturity>=.93);
}
export function careerEventFrame(e,c){
 const when=stamp(e.week);
 const f=(tag,title,detail,art,cue="none",ms=900)=>({tag,title,detail:when+"｜"+detail,art,cue,ms,cls:"birth life-event "+art});
 if(e.type==="spell-start"){
  if(e.reason==="injury-recovery")return f("REBUILD","復帰に向けた調整","故障後の復帰調整を開始","training");
  return f("REST","放牧・休養",(spellReasons[e.reason]??"休養・調整")+"｜予定 "+Math.max(0,e.endWeek-e.startWeek)+"週（調整を含む）","pasture");
 }
 if(e.type==="spell-end")return f("RETURN","復帰調整完了","放牧・調整期間を終了","training");
 if(e.type==="injury")return f("CARE","故障",e.careerEnding?"競走生活を終了する判定":"休養へ｜予定 "+e.recoveryWeeks+"週","stable");
 if(e.type==="local-transfer")return f("NEW CHAPTER","地方競馬へ移籍","新たな舞台へ","gate");
 if(e.type==="retirement"){const n=retirementNote(c);return f("FAREWELL",n.title,n.detail+"｜"+n.message,n.art,n.cue,2200);}
 return null;
}
export function raceLifeFrames(r,history,{enabled=true,speed=1,mode="impact"}={}){
 if(!enabled||speed>=8||mode==="simple")return [];
 const frames=[];
 if(maturityMilestone(r,history))frames.push({tag:"MATURITY",title:"本格化の兆し",detail:"成長曲線が成熟域に到達｜今後の結果は未確定",cls:"birth life-event maturity",art:"birth",cue:"focus",ms:1000});
 const prior=history.filter(x=>x.week<r.week);
 if(prior.length===0||r.finish===1&&!prior.some(x=>x.finish===1)||r.finish===1&&top(r))frames.push({tag:"TRAINER NOTE",title:"調教師コメント（ゲーム内）",detail:trainerComment(r,history),cls:"birth life-event stable",art:"stable",cue:"none",ms:1100});
 return frames;
}
export function renderLifeReport(container,run){
 const doc=container.ownerDocument;container.replaceChildren();
 const list=doc.createElement("ol");list.className="preparation-list";
 const events=run.career.events.map(e=>({week:e.week,frame:careerEventFrame(e,run.career)})).filter(x=>x.frame);
 const races=run.career.history.flatMap(r=>raceLifeFrames(r,run.career.history).map(frame=>({week:r.week,frame:{...frame,detail:stamp(r.week)+"｜"+raceLabel(r)+"｜"+frame.detail}})));
 const items=[...races,...events].sort((a,b)=>a.week-b.week);
 for(const {frame} of items){const li=doc.createElement("li"),h=doc.createElement("strong"),p=doc.createElement("p");h.textContent=frame.title;p.textContent=frame.detail;li.append(h,p);list.append(li);}
 container.append(list);
}
