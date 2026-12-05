import {SERIES} from "./series.mjs";
import {eligibility} from "./race-eligibility.mjs";
import {ageAppropriate} from "./age-policy.mjs";
// Game policy: a season's ambition is not a guarantee of entry.
export function annualCampaign(h,calendar,route,week,history=[]){
 if(h.age<3||!h.wins||h.retired||h.deregistered)return null;
 const keys=route==="classic"?["classic"]:route==="filly"&&h.age===3?["filly"]:route==="dirtClassic"||route==="local"&&h.age===3?["dirt"]:route==="olderSpring"?["spring"]:route==="olderAutumn"?["autumn"]:route==="older"?["spring","autumn"]:[];
 if(h.qualifyingEarnings<5&&!h.gradedWins)return null;
 for(const key of keys){
  const legs=SERIES[key].map(id=>calendar.find(r=>r.eventId===id));
  if(legs.some(r=>!r||!ageAppropriate(h,r)))continue;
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
 return available.filter(r=>r.week<=target.week-rest&&!r.international&&!r.eventId||r.trialFor===target.eventId&&r.week<=target.week-4)
 .sort((a,b)=>Number(b.trialFor===target.eventId)-Number(a.trialFor===target.eventId)||b.level-a.level||a.week-b.week)[0]??null;
}
