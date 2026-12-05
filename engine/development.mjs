// Game-only development and layoff policy. Weeks are relative to January of age two.
import {maturity} from "./condition.mjs";
const earliest={early:22,earlyNormal:28,lateNormal:36,late:44};
export function debutReady(h,week){
 if(h.starts>0||h.registry==="NAR")return true;
 const base=earliest[h.growthType];
 if(base==null)return false;
 const delay=Math.max(0,Math.ceil((65-h.durability)/8));
 return week>=base+delay&&h.fitness>=70&&!h.injured;
}
export function spellDecision(h,history,week,{protectedTarget=false}={}){
 if(h.retired||h.injured||!h.starts||protectedTarget||(h.lastSpellEnd??-Infinity)+18>week)return null;
 const gap=week-(h.lastRaceWeek??-Infinity),w=week%52;
 // A central maiden must still have chances before the three-year-old transfer deadline.
 if(h.registry==="JRA"&&!h.wins)return null;
 const age=h.age,month=Math.floor(w*12/52)+1;
 const next=maturity(h.growthType,age+1,month),now=maturity(h.growthType,age,month);
 const recent=history.slice(-3);
 const struggling=recent.length===3&&recent.every(r=>r.finish>Math.ceil((r.fieldSize??16)/2));
 if(age<=4&&next-now>=.045&&struggling&&gap>=3)return {reason:"growth-wait",weeks:10,trainingWeeks:4};
 if(h.fatigue>=60&&gap>=1)return {reason:"fatigue",weeks:4,trainingWeeks:3};
 if(age>=3&&h.registry==="JRA"&&w>=26&&w<=30&&gap>=2)return {reason:"summer",weeks:5,trainingWeeks:3};
 return null;
}
export function beginSpell(h,week,decision){
 return {...h,spell:{reason:decision.reason,startWeek:week,trainingWeek:week+decision.weeks,endWeek:week+decision.weeks+decision.trainingWeeks}};
}
export function spellAction(h,week){
 if(!h.spell)return null;
 if(week<h.spell.trainingWeek)return "pasture";
 if(week<h.spell.endWeek||h.fitness<65)return "rebuild";
 return null;
}
export function endSpell(h,week){return {...h,spell:null,lastSpellEnd:week};}
