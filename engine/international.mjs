// Fictional international events and provisional game rules, not an official calendar.
const events=[["dubai-turf","Dubai","turf",1800,12],["dubai-dirt","Dubai","dirt",2000,12],["europe-mile","Europe","turf",1600,24],["europe-classic","Europe","turf",2400,39],["america-dirt","USA","dirt",2000,43],["america-turf","USA","turf",2400,43],["hongkong-mile","Hong Kong","turf",1600,48],["hongkong-cup","Hong Kong","turf",2000,48]];
export function internationalCalendar(age,registry){
 if(age<4||!["JRA","NAR"].includes(registry))return [];
 return events.map(([eventId,region,surface,distance,w])=>({id:eventId+"-"+age,eventId,region,international:true,season:age,minAge:4,maxAge:9,week:(age-2)*52+w,month:Math.floor(w*12/52)+1,surface,distance,registries:[registry],minEarnings:12,capacity:16,going:"good",grade:"G1",level:6}));
}
export function canTravel(h,r,history){
 return r.international===true&&h.age>=4&&!h.retired&&!h.injured&&!h.deregistered&&h.fatigue<=35&&h.gradedWins>=1&&h.qualifyingEarnings>=r.minEarnings&&(h.traits?.[r.surface]??0)>=65&&Math.abs(h.optimalDistance-r.distance)<=500&&!history.some(x=>x.international&&x.age===h.age)&&(h.lastRaceWeek==null||r.week-h.lastRaceWeek>=10);
}
export function travelCost(h){return {...h,fatigue:Math.min(100,h.fatigue+12)};}
