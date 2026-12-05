// Reproducible synthetic population stress test. Not a forecast of real racehorse results.
import {breed,TRAITS,seededRandom,mixSeed} from "../engine/genetics.mjs";
import {simulateCareer} from "../engine/career.mjs";
import {derbyInvited} from "../engine/international.mjs";
import {exchangeCalendar} from "../engine/local.mjs";
import {seriesCalendar} from "../engine/series.mjs";
import {trialCalendar} from "../engine/trials.mjs";
const grades=["G1","Jpn1"], graded=["G1","Jpn1","G2","Jpn2","G3","Jpn3"];
export function stress(start=0,count=10000){
 const stats={count:0,starts:0,wins:0,g1Horses:0,g1Wins:0,transfers:0,international:0,exclusions:0,priorities:0,retirements:{},mutations:{},groups:{},violations:0,examples:[]};
 const routes=["auto","classic","mile","sprint","dirtClassic","dirt","older","olderSpring","olderAutumn","local","overseas","filly"];
 const types=["early","earlyNormal","lateNormal","late"];
 const levels=[35,55,70,90];
 const catalogs=new Map();
 const catalog=(age,registry)=>{const key=age+registry;if(!catalogs.has(key))catalogs.set(key,new Map([...exchangeCalendar(age,registry),...seriesCalendar(age,registry),...trialCalendar(age,registry)].map(r=>[r.id,r])));return catalogs.get(key);};
 const flag=(i,msg)=>{stats.violations++;if(stats.examples.length<20)stats.examples.push([i,msg]);};
 for(let i=start;i<start+count;i++){
  const seed=mixSeed(i+13579),rng=seededRandom(mixSeed(seed)),group=i%4,level=levels[group];
  const make=(id,sex)=>({id,sex,growthType:types[Math.floor(rng()*4)],traits:Object.fromEntries(TRAITS.map(t=>[t,Math.max(5,Math.min(98,level+(rng()+rng()-1)*30))]))});
  const foal={...breed(make("s","M"),make("d","F"),{seed}),id:"stress-"+i};
  const requested=i%5===0?routes[Math.floor(i/5)%routes.length]:"auto";
  const route=requested==="filly"&&foal.sex!=="F"?"auto":requested;
  const internationalPolicy=i%11===0?"domestic":i%13===0?"international":"auto";
  try{
   const c=simulateCareer(foal,{route,internationalPolicy});
   const g=stats.groups[level]??={n:0,winHorses:0,gradedHorses:0,g1Horses:0,starts:0};
   g.n++;g.winHorses+=Number(c.wins>0);g.gradedHorses+=Number(c.gradedWins>0);g.g1Horses+=Number(c.g1Wins>0);g.starts+=c.starts;
   stats.count++;stats.starts+=c.starts;stats.wins+=c.wins;stats.g1Horses+=Number(c.g1Wins>0);stats.g1Wins+=c.g1Wins;stats.mutations[foal.mutation]=(stats.mutations[foal.mutation]??0)+1;stats.retirements[c.retirementReason]=(stats.retirements[c.retirementReason]??0)+1;
   stats.transfers+=Number(c.events.some(e=>e.type==="local-transfer"));stats.exclusions+=c.events.filter(e=>e.type==="entry-excluded").length;
   const earned=new Set(c.events.filter(e=>e.type==="priority-earned").map(e=>e.raceId));
   const excluded=new Set(c.events.filter(e=>e.type==="entry-excluded").map(e=>e.week));
   if(c.starts!==c.history.length||c.wins!==c.history.filter(r=>r.finish===1).length||c.g1Wins!==c.history.filter(r=>r.finish===1&&grades.includes(r.grade)).length||!c.retired||!c.breeding.eligible||c.events.filter(e=>e.type==="retirement").length!==1)flag(i,"career totals");
   let last=-1,wonTop=false,localWins=0,lastFallback=-Infinity,wasLocal=false;
   for(let j=0;j<c.history.length;j++){
    const r=c.history[j],past=c.history.slice(0,j),prev=past.at(-1),named=catalog(r.age,r.registry).get(r.raceId);
    if(r.week<=last||r.week>c.retirementWeek||r.age!==2+Math.floor(r.week/52)||r.finish<1||r.finish>r.fieldSize||r.popularity<1||r.popularity>r.fieldSize||excluded.has(r.week))flag(i,"race chronology or field");
    if(r.age===3&&["spring-3","yasuda","teio","kashiwa"].includes(r.eventId))flag(i,"spring age");
    if(named&&(r.age<named.minAge||r.age>named.maxAge||(named.sex&&named.sex!==c.sex)))flag(i,"named eligibility");
    if(named?.registryCaps&&Object.entries(r.fieldRegistries).some(([k,v])=>v>named.registryCaps[k]))flag(i,"registry quota");
    if(r.entryReason==="priority"){stats.priorities++;if(!earned.has(r.raceId))flag(i,"missing priority");}
    if(r.registry==="NAR"){wasLocal=true;if(r.surface!=="dirt")flag(i,"local surface");if(r.localClass&&r.localClass!==(localWins>=6?"A":localWins>=3?"B":"C"))flag(i,"local class");if(r.finish===1&&(r.localClass||r.grade==="LOCAL"))localWins++;}
    else if(wasLocal)flag(i,"unexpected central return");
    if(wonTop&&["WIN","MAIDEN","DEBUT","C","B","A"].includes(r.grade))flag(i,"class drop");
    if(wonTop&&["OP","L"].includes(r.grade)&&(!r.openFallback||r.week-last<12))flag(i,"unexplained open");
    if(r.openFallback){if(r.week-lastFallback<20)flag(i,"open cooldown");lastFallback=r.week;}
    if(r.international){stats.international++;if(internationalPolicy==="domestic"||r.age<3||r.eventId==="kentucky-derby"&&!derbyInvited(past))flag(i,"international eligibility");}
    if(prev?.international&&r.week-prev.week<12&&!(prev.eventId==="uae-derby"&&prev.finish===1&&r.eventId==="kentucky-derby"))flag(i,"travel rest");
    if(r.finish===1&&grades.includes(r.grade))wonTop=true;
    last=r.week;
   }
   for(const e of c.events.filter(e=>e.type==="spell-start")){const end=c.events.find(x=>x.type==="spell-end"&&x.startWeek===e.week);if(c.history.some(r=>r.week>=e.week&&r.week<(end?.week??Infinity)))flag(i,"spell overlap");}
  }catch(e){flag(i,String(e));}
 }
 return stats;
}
