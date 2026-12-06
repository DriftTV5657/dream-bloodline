import {eligibility} from "./race-eligibility.mjs";
import {ageAppropriate} from "./age-policy.mjs";
import {localRaceAllowed} from "./local.mjs";
import {preferredRacePool,isOpenFallbackHorse,isOpen} from "./open-fallback.mjs";

// Route labels are game policy, not actual race-program data.
export const ROUTES=Object.freeze({
  classic:{surface:"turf",minAge:3,maxAge:3,minDistance:1800,maxDistance:3000},
  sprint:{surface:"turf",minAge:3,minDistance:1000,maxDistance:1400},
  mile:{surface:"turf",minAge:3,minDistance:1400,maxDistance:1800},
  older:{surface:"turf",minAge:4,minDistance:1800,maxDistance:3200},
  olderSpring:{surface:"turf",minAge:4,minDistance:1800,maxDistance:3200,months:[3,4,5,6]},
  olderAutumn:{surface:"turf",minAge:4,minDistance:1800,maxDistance:3200,months:[9,10,11,12]},
  filly:{surface:"turf",minAge:3,sex:"F",minDistance:1400,maxDistance:2600},
  dirtClassic:{surface:"dirt",minAge:3,maxAge:3,minDistance:1600,maxDistance:2400},
  dirt:{surface:"dirt",minAge:3,minDistance:1000,maxDistance:2600},
  local:{registry:"NAR",minAge:3},
  overseas:{registry:"OVERSEAS",minAge:3}
});
const validNumber=n=>Number.isFinite(n);
export function recommendRoute(horse,age=3) {
  if(horse.registry==="NAR") return "local";
  if(horse.registry==="OVERSEAS") return "overseas";
  // Only observed performance scores supplied by the simulation; unknown is not zero.
  const o=horse.observed??{};
  if(validNumber(o.dirt)&&(!validNumber(o.turf)||o.dirt>o.turf+10)) return age===3?"dirtClassic":"dirt";
  if(!validNumber(o.distance)) return null;
  if(o.distance<=1400) return "sprint";
  // Prefer the eligible female program for versatile turf fillies and mares; leave the mixed classic route available manually.
  if(horse.sex==="F"&&o.distance<=2600) return "filly";
  if(o.distance<=1800) return "mile";
  return age===3?"classic":"older";
}
export function chooseRoute(horse,choice,at) {
  if(at.age!==2 || at.month!==12 || horse.routeDecision) throw new Error("route decision unavailable");
  if(choice!=="auto"&&!Object.hasOwn(ROUTES,choice)) throw new Error("unknown route");
  if(choice!=="auto"&&ROUTES[choice].sex&&ROUTES[choice].sex!==horse.sex) throw new Error("route sex restriction");
  return {...horse,routeDecision:{mode:choice==="auto"?"auto":"manual",route:choice==="auto"?recommendRoute(horse):choice}};
}
export function activeRoute(horse) {
  const d=horse.routeDecision;
  if(horse.registry==="NAR") return "local";
  if(!d||d.mode==="auto") return recommendRoute(horse,horse.age);
  if(horse.age>=4&&d.route==="classic") return "older";
  if(horse.age>=4&&d.route==="dirtClassic") return "dirt";
  return d.route;
}
const matches=(r,p,h)=> (!p.surface||r.surface===p.surface)&&(!p.registry||r.registries?.includes(p.registry))&&(!p.sex||p.sex===h.sex)&&(h.age>=p.minAge||(h.age===3&&p.minAge===4))&&(p.maxAge==null||h.age<=p.maxAge)&&(!p.months||h.age<p.minAge||p.months.includes(r.month))&&(p.minDistance==null||r.distance>=p.minDistance)&&(p.maxDistance==null||r.distance<=p.maxDistance);
export function planRotation(horse,races,nowWeek,{minRest=4,horizon=26,maxFatigue=70}={}) {
  if(!Number.isInteger(nowWeek)||!Number.isInteger(minRest)||minRest<1||!Number.isInteger(horizon)||horizon<1) throw new Error("invalid planning window");
  if(horse.retired||horse.injured||horse.deregistered|| (horse.fatigue??0)>=maxFatigue) return {target:null,prep:[],reason:"rest"};
  const route=activeRoute(horse),p=ROUTES[route];
  const earliest=Math.max(nowWeek,(horse.lastRaceWeek??-Infinity)+minRest);
  const window=races.filter(r=>Number.isInteger(r.week)&&r.week>=earliest&&r.week<=nowWeek+horizon&&ageAppropriate(horse,r)&&localRaceAllowed(horse,r)&&(!p||matches(r,p,horse)));
  // Only current eligibility is known; a target that needs future earnings stays conditional.
  const grade={G1:5,Jpn1:5,G2:4,Jpn2:4,G3:3,Jpn3:3,LOCAL:2,A:2,B:1,C:1,OP:2,L:2,WIN:1,MAIDEN:0,DEBUT:0};
  const rank=r=>grade[r.grade]??0;
  const candidates=isOpenFallbackHorse(horse)?preferredRacePool(horse,window.filter(r=>eligibility(horse,r).eligible)):window.filter(r=>{const e=eligibility(horse,r);return e.eligible||e.reason==="earnings";});
  const target=candidates.sort((a,b)=>rank(b)-rank(a)||a.week-b.week||String(a.id).localeCompare(String(b.id)))[0];
  if(!target)return {target:null,prep:[],reason:"no-race"};
  const available=window.filter(r=>r.week<=target.week-minRest&&eligibility(horse,r).eligible&&rank(r)<=rank(target)&&!(isOpenFallbackHorse(horse)&&rank(r)<3));
  const prep=available.sort((a,b)=>b.week-a.week||rank(b)-rank(a))[0];
  return {route,target:{id:target.id,week:target.week,conditional:!eligibility(horse,target).eligible},prep:prep?[{id:prep.id,week:prep.week}]:[],reason:isOpenFallbackHorse(horse)&&isOpen(target)?"open-fallback":"planned"};
}
