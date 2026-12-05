// Fictional career and breeding decisions, not real stud-market or veterinary advice.
import {maturity} from "./condition.mjs";
const top=r=>["G1","Jpn1"].includes(r.grade)&&r.finish===1;
const poor=r=>r.finish>Math.ceil((r.fieldSize??16)/2);
export function careerRetirement(h,history,week,{preference=.5,injuries=0}={}){
 if(h.retired)return h.retirementReason??"retired";
 if(h.age>=10)return "age";
 if(h.injured||h.spell)return null;
 const w=week%52,month=Math.floor(w*12/52)+1;
 const now=maturity(h.growthType,h.age,month),next=maturity(h.growthType,h.age+1,month);
 const growing=next>now+.025;
 const recent=history.slice(-6),struggling=recent.length===6&&recent.every(poor);
 const last=history.at(-1),gap=week-(last?.week??-Infinity);
 const g1=history.filter(top).length;
 if(h.age>=4&&injuries>=3&&h.durability<55&&gap>=8&&!growing)return "soundness";
 if(w!==51||!h.starts||growing)return null;
 if(h.age<(h.growthType==="late"?6:h.growthType==="lateNormal"?5:3))return null;
 // Complete the current season rather than retiring in the middle of a target campaign.
 if(h.sex==="M"&&h.registry==="JRA"&&h.age>=3&&g1>=3&&now>=.93&&preference<.24)return "stud";
 if(h.sex==="F"&&h.age>=3&&g1>=2&&now>=.93&&preference<.18)return "breeding";
 if(h.sex==="F"&&h.age>=4&&h.registry==="JRA"&&h.wins>0&&
    (now<.87||(h.age>=5&&preference<.65)||(g1>=1&&preference<.38)))return "breeding";
 if(h.age>=5&&struggling&&now<.85)return h.registry==="NAR"?"local-decline":"decline";
 if(h.age>=6&&h.registry==="NAR"&&struggling&&!growing&&h.wins===0)return "local-no-win";
 if(h.age>=7&&now<.78&&recent.every(r=>r.finish!==1))return "decline";
 if(h.age>=8&&h.registry==="JRA"&&now<.8)return "decline";
 return null;
}
export function breedingProfile(career){
 if(!career.retired)return {eligible:false,recommended:false,role:null,tier:null};
 // All simulated intact horses remain available as a player choice, including winless horses.
 const role=career.sex==="M"?"stallion":career.sex==="F"?"broodmare":null;
 const g1=career.history?.filter(r=>r.grade==="G1"&&r.finish===1).length??0;
 const jpn1=career.history?.filter(r=>r.grade==="Jpn1"&&r.finish===1).length??0;
 const tier=g1>=3?"elite":g1+jpn1>=1?"champion":career.gradedWins>=1?"graded":career.wins>=1?"winner":"unproven";
 return {eligible:!!role,recommended:!!role&&(role==="broodmare"||g1+jpn1>0||career.gradedWins>=1),role,tier};
}
