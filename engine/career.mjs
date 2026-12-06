// Synthetic test calendar, not a reproduction of official JRA/NAR schedules.
import {seededRandom,TRAITS,distanceFromTraits} from "./genetics.mjs";
import {initializeCondition,weeklyUpdate,afterRace,maturity,planWithCondition} from "./condition.mjs";
import {chooseRoute,activeRoute,ROUTES} from "./rotation.mjs?v=sex01";
import {SERIES,seriesCalendar,seriesAchievements,dualSurfaceChampion} from "./series.mjs";
import {internationalCalendar,japanRoadCalendar,derbyInvited,linkedDerbyTrip,canTravel,travelCost} from "./international.mjs";
import {eligibility,transferToLocal,entryField} from "./race-eligibility.mjs";
import {trialCalendar,awardPriority,chooseTrial} from "./trials.mjs";
import {exchangeCalendar,localCalendar,localRaceAllowed} from "./local.mjs";
import {debutReady,spellDecision,beginSpell,spellAction,endSpell} from "./development.mjs";
import {careerRetirement,breedingProfile} from "./retirement.mjs";
import {ageAppropriate} from "./age-policy.mjs";
import {preferredRacePool,isOpenFallbackHorse,isOpen} from "./open-fallback.mjs";
import {annualCampaign,campaignChoice,preservesCampaign} from "./annual-campaign.mjs";
import {simulateRace,chooseJockey} from "./race.mjs";
import {namedRaceCalendar} from "./real-race-calendar.mjs";
import {raceConditions,venueCandidates} from "./race-conditions.mjs";
const clamp=(n)=>Math.max(0,Math.min(100,n));
const grades=["DEBUT","MAIDEN","WIN","OP","G3","G2","G1"];
const levels=[0,0,1,3,5,8,12];
const powers=[38,42,51,59,66,73,81];
const styles=["escape","front","stalk","close"];
const growths=["early","earlyNormal","lateNormal","late"];
export function syntheticCalendar(age,registry){
 if(registry==="NAR")return localCalendar(age,registry);
 const races=[];
 for(let w=0;w<52;w++){
  if(age===2&&w<22)continue;
  const month=Math.min(12,Math.floor(w*12/52)+1),week=(age-2)*52+w;
  for(const surface of registry==="NAR"?["dirt"]:["turf","dirt"]){
   for(const distance of [1000,1200,1300,1400,1600,1700,1800,1900,2000,2100,2200,2400,2500,2600,3000,3200]){
    if(!venueCandidates(registry,month,surface,distance).length)continue;
    for(let level=0;level<3;level++){
     if(level>=4&&(w%4!==level%4||age===2&&w<34))continue;
     if(level===6&&age===2&&w<47)continue;
     if(level===6&&age>=3)continue;
     if(level===6&&age>=3&&![3,4,5,6,9,10,11,12].includes(month))continue;
     races.push({synthetic:true,id:[registry,age,w,surface,distance,level].join("-"),season:age,minAge:age,maxAge:age,registries:[registry],minEarnings:levels[level],capacity:registry==="NAR"?12:18,surface,distance,going:"good",month,week,grade:grades[level],level});
    }
   }
  }
 }
 return races;
}
// Immutable-by-convention calendar cache: no per-horse state is stored here.
const calendarCache=new Map();
function indexedCalendar(age,registry,travelEnabled){
 const key=[age,registry,travelEnabled].join(":");
 if(!calendarCache.has(key)){
  const all=[...syntheticCalendar(age,registry),...namedRaceCalendar(age,registry),...seriesCalendar(age,registry),...exchangeCalendar(age,registry),...trialCalendar(age,registry),...japanRoadCalendar(age,registry),...(travelEnabled?internationalCalendar(age,registry):[])];
  const byWeek=new Map();
  for(const r of all){if(r.eventId)continue;if(!byWeek.has(r.week))byWeek.set(r.week,[]);byWeek.get(r.week).push(r);}
  // Synthetic entries are week-ordered; named entries retain source order.
  calendarCache.set(key,{byWeek,named:all.filter(r=>r.eventId)});
 }
 return calendarCache.get(key);
}
function calendarWindow(index,start,end){
 const out=[];for(let w=start;w<=end;w++)for(const r of index.byWeek.get(w)??[])out.push(r);
 return out.concat(index.named.filter(r=>r.week>=start&&r.week<=end));
}
function classAllows(h,r){
 if(h.registry==="NAR"){
  if(r.localClass)return localRaceAllowed(h,r);
  if(r.localStakes)return !h.hasG1Win&&(h.localWins??0)>=3;
  if(r.exchange||r.international)return (h.localWins??0)>=3||h.gradedWins>=1;
  return false;
 }
 if(h.starts===0)return r.level===0;
 if(h.wins===0)return r.level===1;
 if(r.level<2)return false;
 if(h.hasG1Win&&r.level<3)return false;
 if(r.level===2&&h.qualifyingEarnings>=5)return false;
 return true;
}
function opponents(r,h,rng,count=r.capacity-1){
 return Array.from({length:count},(_,i)=>{
  const opponentRegistry=r.registryCaps?(i%3===0?"JRA":"NAR"):h.registry;
  const base=powers[r.level]+(r.exchange&&opponentRegistry==="JRA"?3:0)+(rng()+rng()+rng()-1.5)*26;
  const traits=Object.fromEntries(TRAITS.map(t=>[t,clamp(base+(rng()-.5)*20)]));
  traits[r.surface]=clamp(65+rng()*30);
  const opponentAge=r.minAge===3&&r.maxAge>3?Math.min(r.maxAge,4+Math.floor(rng()*4)):h.age;
  return {id:"opponent-"+i,age:opponentAge,sex:r.sex??(rng()<.5?"M":"F"),registry:opponentRegistry,qualifyingEarnings:r.minEarnings,growthType:growths[Math.floor(rng()*4)],fitness:70+rng()*30,fatigue:rng()*20,style:styles[Math.floor(rng()*4)],optimalDistance:r.distance+(rng()-.5)*500,traits,jockeySkill:50+rng()*35};
 });
}
export function achievements(career){
 const a=[];
 if(career.starts)a.push("debut");
 if(career.wins)a.push("first-win");
 if(career.gradedWins)a.push("graded-win");
 if(career.g1Wins)a.push("g1-win");
 if(career.g1Wins>=3)a.push("three-g1-wins");
 if(career.g1Wins&&career.mutation==="exceptional")a.push("exceptional-g1");
 if(career.history.some(x=>x.registry==="NAR"&&x.exchange&&x.finish===1&&["G1","Jpn1"].includes(x.grade)))a.push("local-journey");
 if(career.starts>=20)a.push("long-career");
 return a;
}
export function hallOfFame(career){
 return {eligible:career.g1Wins>=5,criterion:"five-g1-wins",id:career.id,g1Wins:career.g1Wins,wins:career.wins,starts:career.starts};
}
function routeAllowsRace(h,r,routeKey,routeRules){
 if(h.age<3||!routeKey)return true;
 if(routeKey==="overseas")return true; // international eligibility and travel policy are checked separately
 if(routeKey==="local")return r.surface==="dirt";
 const p=routeRules[routeKey];
 if(!p)return true;
 return (!p.surface||r.surface===p.surface)&&(!p.sex||p.sex===h.sex)
  &&(p.minDistance==null||r.distance>=p.minDistance)&&(p.maxDistance==null||r.distance<=p.maxDistance)
  &&(h.age<(p.minAge??3)||!p.months||p.months.includes(r.month));
}
function nextCrownLeg(history,calendar,series,age,week){
 for(const legs of Object.values(series)){
  let i=0;
  while(i<legs.length&&history.some(x=>x.age===age&&x.eventId===legs[i]&&x.finish===1))i++;
  if(i===0||i===legs.length)continue;
  if(history.some(x=>x.age===age&&x.eventId===legs[i]))continue;
  if(calendar.some(r=>r.eventId===legs[i]&&r.week>=week))return legs[i];
 }
 return null;
}
function chooseCareerRace(available,pool,nextLeg,planned,week,lastRaceWeek,rest,preferInternational){
 const crown=nextLeg?available.find(r=>r.eventId===nextLeg):null;
 if(crown)return crown;
 const overseas=preferInternational?pool.filter(r=>r.international).sort((a,b)=>a.week-b.week)[0]:null;
 if(overseas)return overseas;
 const special=pool.filter(r=>r.eventId&&r.week-week<=10&&r.week-(lastRaceWeek??-Infinity)>=rest).sort((a,b)=>a.week-b.week)[0];
 return special??pool.find(r=>r.id===planned?.id)??[...pool].sort((a,b)=>b.level-a.level||a.week-b.week||String(a.id).localeCompare(String(b.id)))[0]??null;
}
export function simulateCareer(foal,{seed=foal.seed,route="auto",allowLocal=true,allowInternational=true,internationalPolicy="auto"}={}){
 if(!["auto","domestic","international"].includes(internationalPolicy))throw new Error("unknown international policy");
 const travelEnabled=allowInternational&&internationalPolicy!=="domestic";
 const rng=seededRandom(seed),history=[],events=[];
 let h=initializeCondition({...foal,age:2,registry:"JRA",qualifyingEarnings:0,wins:0,g1Wins:0,gradedWins:0,hasG1Win:false,style:styles[Math.floor(rng()*4)],optimalDistance:Number.isFinite(foal.optimalDistance)?Math.max(1000,Math.min(3400,foal.optimalDistance)):distanceFromTraits(foal.traits),observed:{},priorityEntries:[]});
 const observations={turf:[],dirt:[]},distances=[];
 let calendar=[],calendarIndex=null,calendarKey="",plan=null;
 let annualStarts=0,lastAge=2,injuries=0,retirementWeek=415;
 const retirementPreference=seededRandom((seed^0x9e3779b9)>>>0)();
 const jockeys=[{id:"fictional-a",skill:75},{id:"fictional-b",skill:65}];
 for(let week=0;week<416&&!h.retired;week++){
  const age=2+Math.floor(week/52),w=week%52,month=Math.min(12,Math.floor(w*12/52)+1);
  if(age!==lastAge){
   const endReason=careerRetirement(h,history,week-1,{preference:retirementPreference,injuries});
   if(endReason){retirementWeek=week-1;h={...h,retired:true,retirementReason:endReason};break;}
  }
  h={...h,age};
  if(age!==lastAge){annualStarts=0;lastAge=age;h={...h,priorityEntries:[]};}
  const local=h.registry==="NAR", limit=age===2?(h.growthType==="late"?2:h.growthType==="lateNormal"?3:4):local?10:h.hasG1Win?5:6;
  const rest=local?5:h.hasG1Win?9:7;
  retirementWeek=week;
  const reason=w===51?null:careerRetirement(h,history,week,{preference:retirementPreference,injuries});
  if(reason){h={...h,retired:true,retirementReason:reason};break;}
  if(age===2&&w===51&&!h.routeDecision){h=chooseRoute(h,route,{age:2,month:12});events.push({week,type:"route",decision:h.routeDecision});plan=null;}
  if(age===3&&h.registry==="JRA"&&!h.injured&&((w>=40&&!h.wins)||(w>=4&&route==="local"&&allowLocal))){
   if(!allowLocal){h={...h,retired:true,retirementReason:"no-win"};break;}
   h=transferToLocal({...h,deregistered:true});events.push({week,type:"local-transfer",reason:route==="local"?"chosen-route":"no-central-win"});plan=null;
  }
  const key=age+":"+h.registry;
  if(key!==calendarKey){calendarIndex=indexedCalendar(age,h.registry,travelEnabled);calendar=calendarIndex.named;calendarKey=key;plan=null;}
  if(h.injured){
   h=weeklyUpdate(h,"rest");plan=null;
   if(!h.injured){h=beginSpell(h,week,{reason:"injury-recovery",weeks:0,trainingWeeks:4});events.push({week,type:"spell-start",...h.spell});}
   continue;
  }
  if(h.spell){
   const action=spellAction(h,week);
   if(action){h=weeklyUpdate(h,action);plan=null;continue;}
   const spell=h.spell;h=endSpell(h,week);events.push({week,type:"spell-end",reason:spell.reason,startWeek:spell.startWeek});plan=null;
  }
  h=weeklyUpdate(h,h.fatigue>35?"rest":h.fitness<85?"normal":"light");
  if(!debutReady(h,week)||h.fatigue>=70||annualStarts>=limit){plan=null;continue;}
  const campaign=annualCampaign(h,calendar,activeRoute(h),week,history);
  const protectedTarget=Boolean(campaign&&campaign.target.week-week<=8)||calendar.some(r=>r.eventId&&r.level===6&&!r.international&&r.week>=week&&r.week<=week+8&&classAllows(h,r)&&eligibility(h,r).eligible&&ageAppropriate(h,r)&&routeAllowsRace(h,r,activeRoute(h),ROUTES)&&Math.abs(r.distance-h.optimalDistance)<=600&&r.week-(h.lastRaceWeek??-Infinity)>=(local?5:7));
  const spell=spellDecision(h,history,week,{protectedTarget});
  if(spell){h=beginSpell(h,week,spell);events.push({week,type:"spell-start",...h.spell});h=weeklyUpdate(h,"pasture");plan=null;continue;}
  const nextLeg=nextCrownLeg(history,calendar,SERIES,age,week);
  const recentTrial=history.at(-1);
  const gapOK=(r,atStart=false)=>{const gap=r.week-(h.lastRaceWeek??-Infinity);const targeted=(nextLeg!=null&&r.eventId===nextLeg)||(recentTrial?.trialFor!=null&&r.eventId===recentTrial.trialFor);const derbyPrep=r.eventId==="kentucky-derby"&&recentTrial?.roadPoints>0&&derbyInvited(history)&&gap>=6&&h.durability>=55&&(!atStart||h.fatigue<=35);return linkedDerbyTrip(h,r,history)||derbyPrep||gap>=rest||(targeted&&gap>=4&&h.durability>=55&&(!atStart||h.fatigue<=35));};
  const travelRest=history.at(-1)?.international&&week-history.at(-1).week<12;
  if(travelRest&&!calendar.some(r=>r.week>=week&&r.week<=week+12&&linkedDerbyTrip(h,r,history))){plan=null;continue;}
  if(!plan||plan.week<week){
   const available=calendarWindow(calendarIndex,week,week+16).filter(r=>classAllows(h,r)&&eligibility(h,r).eligible&&ageAppropriate(h,r)&&gapOK(r)&&(!travelRest||linkedDerbyTrip(h,r,history))&&(!r.international||canTravel(h,r,history)));
   const routeKey=age>=3?activeRoute(h):null;
   const explicitTravel=internationalPolicy==="international"||routeKey==="overseas";
   const domesticMajor=available.some(r=>!r.international&&r.eventId&&r.level===6&&routeAllowsRace(h,r,routeKey,ROUTES)&&Math.abs(r.distance-h.optimalDistance)<=600);
   const routed=available.filter(r=>routeAllowsRace(h,r,routeKey,ROUTES)&&(!r.international||explicitTravel||linkedDerbyTrip(h,r,history)||!domesticMajor));
   const suited=routed.filter(r=>Math.abs(r.distance-h.optimalDistance)<=(r.eventId?600:250));
   const distancePool=suited.length?suited:routed;
   // Explore the other surface only when viable; avoid arbitrary dirt-first ID sorting.
   const bestSurface=h.traits.turf>=h.traits.dirt?"turf":"dirt";
   const explore=age===2&&h.starts===1&&Math.abs(h.traits.turf-h.traits.dirt)<=18;
   const desiredSurface=explore?(history[0]?.surface==="turf"?"dirt":"turf"):bestSurface;
   const surfacePool=(!routeKey||age===2)?distancePool.filter(r=>r.surface===desiredSurface):distancePool;
   const pool=preferredRacePool(h,surfacePool.length?surfacePool:distancePool);
   const p=planWithCondition(h,pool,week,{horizon:16,minRest:rest});
   const priorityTarget=pool.filter(r=>eligibility(h,r).reason==="priority").sort((a,b)=>a.week-b.week)[0];
   const trialTarget=chooseTrial(h,pool,calendar,week,routeKey);
   const linked=pool.find(r=>linkedDerbyTrip(h,r,history));
   const invitedDerby=pool.find(r=>r.eventId==="kentucky-derby"&&derbyInvited(history));
   const road=travelEnabled&&age<=3&&(explicitTravel||h.traits.dirt>=h.traits.turf+15)&&h.traits.dirt>=70&&!derbyInvited(history)?pool.filter(r=>r.roadPoints&&r.week<=week+10&&r.week<=(age===3?64:51)).sort((a,b)=>a.week-b.week)[0]:null;
   const campaignRace=campaignChoice(campaign,available.filter(r=>routeAllowsRace(h,r,routeKey,ROUTES)),h,week,rest);
   plan=linked??available.find(r=>nextLeg!=null&&r.eventId===nextLeg)??invitedDerby??(explicitTravel?pool.find(r=>r.international):null)??priorityTarget??campaignRace??trialTarget??road??chooseCareerRace(available,pool,nextLeg,p.target,week,h.lastRaceWeek,rest,explicitTravel);
   if(plan&&campaign&&!(plan.international&&explicitTravel)&&!linkedDerbyTrip(h,plan,history)&&!preservesCampaign(campaign,plan,week,rest,h))plan=campaignRace??null;
   if(!plan)continue;
  }
  if(plan.week!==week)continue;
  const r=raceConditions(plan,h.registry,seed);plan=null;
  const campaignRoute=age>=3?activeRoute(h):null;
  const openFallback=isOpenFallbackHorse(h)&&isOpen(r);
  if(!debutReady(h,week)||h.fitness<65||(travelRest&&!linkedDerbyTrip(h,r,history))||!gapOK(r,true)||!classAllows(h,r)||!eligibility(h,r).eligible||!ageAppropriate(h,r)||r.international&&!canTravel(h,r,history))continue;
  const crowded=r.level===6||r.trialFor!=null||r.exchange;
  const entrants=opponents(r,h,rng,r.registryCaps?r.capacity+10:crowded?r.capacity-1+Math.floor(rng()*7):r.capacity-1).map(o=>({...o,qualifyingEarnings:crowded?r.minEarnings+Math.floor(rng()*9):r.minEarnings,priorityEntries:crowded&&rng()<.15?[{raceId:r.id,season:r.season}]:[]}));
  const entry=entryField(h,entrants,r,rng);
  if(!entry.accepted){events.push({week,type:"entry-excluded",raceId:r.id,reason:entry.reason,registered:entry.registered});continue;}
  const shortTurn=week-(h.lastRaceWeek??-Infinity)<rest;
  if(shortTurn)h={...h,fatigue:Math.min(100,h.fatigue+15)};
  if(r.international){h=travelCost(h);events.push({week,type:"international-trip",region:r.region,raceId:r.id});}
  const j=chooseJockey(h,jockeys);h={...h,jockeyId:j.id,jockeySkill:j.skill};
  const out=simulateRace([h,...entry.field.filter(o=>o.id!==h.id)],r,Math.floor(rng()*4294967296));
  const result=out.results.find(x=>x.id===h.id),win=result.finish===1,graded=r.level>=4&&!r.localStakes,g1=r.level===6;
  const earnings=win?Math.max(1,Math.floor(r.level/2)+1):graded&&result.finish===2?Math.max(1,Math.floor(r.level/3)):0;
  h=afterRace(h,week,rng(),rng());annualStarts++;
  if(h.injured||h.retirementReason==="injury"){injuries++;events.push({week,type:"injury",careerEnding:h.retired,recoveryWeeks:h.injuryWeeks});}
  if(h.registry==="NAR"&&win&&(r.localClass||r.localStakes)){h={...h,localWins:(h.localWins??0)+1,localStakesWins:(h.localStakesWins??0)+Number(!!r.localStakes)};}
  if(openFallback){h={...h,lastOpenFallbackWeek:week};events.push({week,type:"open-fallback",raceId:r.id,reason:"no-suitable-graded-race"});}
  h={...h,wins:h.wins+Number(win),gradedWins:h.gradedWins+Number(win&&graded),g1Wins:h.g1Wins+Number(win&&g1),hasG1Win:h.hasG1Win||win&&g1,qualifyingEarnings:h.qualifyingEarnings+earnings};
  const previousRights=h.priorityEntries??[];
  h=awardPriority({...h,priorityEntries:previousRights.filter(p=>p.raceId!==r.id)},r,result.finish,calendar);
  for(const p of h.priorityEntries)if(!previousRights.some(old=>old.raceId===p.raceId))events.push({week,type:"priority-earned",...p});
  const score=100*(entry.field.length-result.finish)/(entry.field.length-1);
  observations[r.surface].push(score);distances.push({distance:r.distance,score});
  const observed={};for(const surface of ["turf","dirt"]){const a=observations[surface];if(a.length)observed[surface]=a.reduce((s,x)=>s+x,0)/a.length;}
  const best=[...distances].sort((a,b)=>b.score-a.score)[0];
  observed.distance=Math.round((best.distance*.45+h.optimalDistance*.55)/100)*100;
  h={...h,observed};
  history.push({...result,finishGapSeconds:result.finish===1?out.results[1].marginSeconds:result.finish===2?result.marginSeconds:null,raceId:r.id,eventId:r.eventId??null,maturity:maturity(h.growthType,age,month),fitness:h.fitness,fatigue:h.fatigue,raceName:r.name??null,venue:r.venue,going:r.going,campaignRoute,exchange:!!r.exchange,localClass:r.localClass??null,fieldRegistries:entry.field.reduce((a,o)=>(a[o.registry]=(a[o.registry]??0)+1,a),{}),trialFor:r.trialFor??null,roadPoints:r.roadPoints??0,entryReason:entry.reason,registered:entry.registered,fieldSize:entry.field.length,openFallback,shortTurn,international:!!r.international,region:r.region??null,week,age,month:r.month,grade:r.grade,registry:h.registry,surface:r.surface,distance:r.distance,earnings,pace:out.pace,jockeyId:j.id});
 }
 if(!h.retired)h={...h,retired:true,retirementReason:"age"};
 events.push({week:retirementWeek,type:"retirement",reason:h.retirementReason,age:h.age});
 const career={...h,history,events,retirementWeek,retirementAge:h.age,injuries};return {...career,breeding:breedingProfile(career),achievements:[...achievements(career),...seriesAchievements(history),...(dualSurfaceChampion(history)?["dual-surface-champion"]:[]),...(history.some(r=>r.international&&r.finish===1&&r.grade==="G1")?["world-champion"]:[])],hallOfFame:hallOfFame(career)};
}
