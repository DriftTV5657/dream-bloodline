// Synthetic game tuning, not veterinary or historical statistics.
import {planRotation} from "./rotation.mjs";
const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
export const CURVES=Object.freeze({
 early:[.87,1,.98,.90,.79,.67,.55],
 earlyNormal:[.76,.93,1,.98,.90,.80,.69],
 lateNormal:[.65,.82,.95,1,.98,.90,.80],
 late:[.55,.72,.87,.97,1,.98,.90]
});
const num=(x,label)=>{if(!Number.isFinite(x))throw new Error("invalid "+label);return x};
export function maturity(type,age,month=1){
 const curve=CURVES[type];if(!curve||!Number.isInteger(age)||age<2||!Number.isInteger(month)||month<1||month>12)throw new Error("invalid maturity input");
 const t=age-2+(month-1)/12,i=Math.floor(t);
 return i>=curve.length-1?Math.max(.35,curve.at(-1)-.07*(t-curve.length+1)):curve[i]+(curve[i+1]-curve[i])*(t-i);
}
export function initializeCondition(h){
 if(!CURVES[h.growthType])throw new Error("invalid growth type");
 return {...h,durability:clamp(num(h.durability,"durability")),fatigue:0,fitness:45,injuryWeeks:0,injured:false,retired:false,starts:0};
}
export function weeklyUpdate(h,action="rest"){
 if(!["rest","light","normal","hard","pasture","rebuild"].includes(action))throw new Error("invalid action");
 if(h.retired)return {...h};
 const fatigue=num(h.fatigue,"fatigue"),fitness=num(h.fitness,"fitness");
 if(h.injured){const left=Math.max(0,h.injuryWeeks-1);return {...h,injuryWeeks:left,injured:left>0,fatigue:clamp(fatigue-12),fitness:clamp(fitness-2)};}
 const changes={rest:[-14,-2],light:[-7,1],normal:[5,4],hard:[13,6],pasture:[-18,-4],rebuild:[2,8]}[action];
 return {...h,fatigue:clamp(fatigue+changes[0]),fitness:clamp(fitness+changes[1])};
}
export function raceRisk(h,week){
 const gap=week-(h.lastRaceWeek??-Infinity);
 return clamp(.003+.035*(num(h.fatigue,"fatigue")/100)**3+.018*(1-clamp(num(h.durability,"durability"))/100)+.012*Math.max(0,4-gap)+.003*Math.max(0,h.age-5),0,.25);
}
export function recommendedRest(h){
 return Math.min(12,4+Math.floor(num(h.fatigue,"fatigue")/25)+ (h.durability<40?2:0));
}
export function racePerformance(h,base,month=1){
 return Math.max(0,num(base,"base")*maturity(h.growthType,h.age,month)*(.8+.2*h.fitness/100)*(1-.25*h.fatigue/100));
}
export function afterRace(h,week,draw,severity){
 if(h.retired||h.injured||h.deregistered||!Number.isInteger(week)||week<0||(h.lastRaceWeek!=null&&week<=h.lastRaceWeek))throw new Error("race unavailable");
 for(const d of [draw,severity])if(!Number.isFinite(d)||d<0||d>=1)throw new Error("invalid random draw");
 const injury=draw<raceRisk(h,week),careerEnding=injury&&severity<.08;
 return {...h,lastRaceWeek:week,starts:(h.starts??0)+1,fatigue:clamp(h.fatigue+24),fitness:clamp(h.fitness-6),injured:injury&&!careerEnding,injuryWeeks:injury&&!careerEnding?4+Math.floor(severity*16):0,retired:careerEnding,retirementReason:careerEnding?"injury":null};
}
export function retirementDecision(h,{declining=false,breedingInterest=false}={}){
 if(h.retired)return h.retirementReason??"retired";
 if(h.injured)return null;
 if(h.age>=10)return "age";
 if(h.age>=5&&h.sex==="F"&&breedingInterest&&declining)return "breeding";
 if(h.age>=7&&declining)return "decline";
 return null;
}
export function planWithCondition(h,races,week,options={}){
 return planRotation(h,races,week,{...options,minRest:Math.max(options.minRest??4,recommendedRest(h))});
}
