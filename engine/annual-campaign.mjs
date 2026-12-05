import {SERIES} from "./series.mjs";
import {eligibility} from "./race-eligibility.mjs";
import {ageAppropriate} from "./age-policy.mjs";
// Game policy: a season's ambition is not a guarantee of entry.
export function annualCampaign(h,calendar,route,week,history=[]){
 if(h.age<3||!h.wins||h.retired||h.deregistered)return null;
 const keys=route==="classic"?["classic"]:route==="filly"&&h.age===3?["filly"]:route==="dirtClassic"||route==="local"&&h.age===3?["dirt"]:route==="olderSpring"?["spring"]:route==="olderAutumn"?["autumn"]:route==="older"?["spring","autumn"]:[];
 if(h.qualifyingEarnings<5&&!h.gradedWins)return null;
 const individual={sprint:["takamatsunomiya","sprinters"],mile:["nhk-mile","yasuda","mile-championship"],filly:["victoria-mile","queen-elizabeth"]};
 const ids=individual[route];
 if(ids&&(route!=="filly"||h.age>=4)){
  const goals=calendar.filter(r=>ids.includes(r.eventId)&&ageAppropriate(h,r)&&h.age>=r.minAge&&(r.maxAge==null||h.age<=r.maxAge)&&(!r.sex||r.sex===h.sex)&&r.registries.includes(h.registry)&&Math.abs(r.distance-h.optimalDistance)<=600&&r.week>=week&&!history.some(x=>x.age===h.age&&x.eventId===r.eventId)).sort((a,b)=>a.week-b.week);
  if(goals.length)return {key:route,target:goals[0],legs:goals.map(r=>r.eventId)};
 }
 for(const key of keys){
  const legs=SERIES[key].map(id=>calendar.find(r=>r.eventId===id));
  if(legs.some(r=>!r))continue;
  const eligibleLegs=legs.filter(r=>ageAppropriate(h,r)&&(!r.sex||r.sex===h.sex)&&r.registries.includes(h.registry));
  if(eligibleLegs.length!==legs.length)continue;
  if(legs.some(r=>Math.abs(r.distance-h.optimalDistance)>1100))continue;
  const target=legs.find(r=>r.week>=week&&!history.some(x=>x.age===h.age&&x.eventId===r.eventId));
  if(!target)continue;
  return {key,target,legs:legs.map(r=>r.eventId)};
 }
 return null;
}
export function campaignChoice(campaign,available,h,week,rest){
 if(!campaign)return null;
 const target=campaign.target;
 if(target.week<week||target.week-week>16)return null;
 const direct=available.find(r=>r.id===target.id);
 if(direct)return direct;
 if(eligibility(h,target).eligible)return null;
 // Prefer a qualifying trial, otherwise a class-appropriate race with recovery time.
 return available.filter(r=>r.week>=week&&!r.international&&((r.week<=target.week-rest&&!r.eventId)||(r.trialFor===target.eventId&&r.week<=target.week-4&&(target.week-r.week>=rest||h.durability>=55))))
 .sort((a,b)=>Number(b.trialFor===target.eventId)-Number(a.trialFor===target.eventId)||b.level-a.level||a.week-b.week)[0]??null;
}

// A nearby eligible target should not be sacrificed to an unrelated prep race.
export function preservesCampaign(campaign,r,week,rest,h){
 if(!campaign||campaign.target.week<week||campaign.target.week-week>16)return true;
 const target=campaign.target;
 if(r.week<week)return false;
 if(r.id===target.id)return true;
 if(r.week>=target.week)return false;
 const gap=target.week-r.week;
 return gap>=rest||(r.trialFor===target.eventId&&gap>=4&&h.durability>=55);
}
