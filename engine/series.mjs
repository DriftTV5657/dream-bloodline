// Named series are game-defined milestones; weeks are provisional simulation slots.
export const SERIES=Object.freeze({
 classic:["classic-1","classic-2","classic-3"],
 filly:["filly-1","filly-2","filly-3"],
 spring:["spring-1","spring-2","spring-3"],
 autumn:["autumn-1","autumn-2","autumn-3"],
 dirt:["dirt-1","dirt-2","dirt-3"]
});
const slots=[
 ["classic-1",3,3,14,"turf",2000],["classic-2",3,3,21,"turf",2400],["classic-3",3,3,42,"turf",3000],
 ["filly-1",3,3,13,"turf",1600,"F"],["filly-2",3,3,20,"turf",2400,"F"],["filly-3",3,3,40,"turf",2000,"F"],
 ["spring-1",4,9,12,"turf",2000],["spring-2",4,9,17,"turf",3200],["spring-3",3,9,25,"turf",2200],
 ["autumn-1",3,9,43,"turf",2000],["autumn-2",3,9,47,"turf",2400],["autumn-3",3,9,51,"turf",2500],
 ["dirt-1",3,3,17,"dirt",1800],["dirt-2",3,3,23,"dirt",2000],["dirt-3",3,3,40,"dirt",2000],
 ["nhk-mile",3,3,18,"turf",1600],["yasuda",3,9,23,"turf",1600],["sprinters",3,9,38,"turf",1200],["mile-championship",3,9,46,"turf",1600],["queen-elizabeth",3,9,45,"turf",2200,"F"],["takamatsunomiya",4,9,12,"turf",1200],["victoria-mile",4,9,19,"turf",1600,"F"]
];
const programMinAge={"spring-3":4,yasuda:4};
export function seriesCalendar(age,registry){
 if(!["JRA","NAR"].includes(registry))return [];
 return slots.filter(([id,min,max])=>age>=min&&age<=max&&(id.startsWith("dirt")||registry==="JRA")).map(([eventId,minAge,maxAge,w,surface,distance,sex])=>({
 id:eventId+"-"+age,eventId,season:age,minAge,maxAge,programMinAge:programMinAge[eventId]??minAge,week:(age-2)*52+w,month:Math.floor(w*12/52)+1,surface,distance,sex,registries:eventId.startsWith("dirt")?["JRA","NAR"]:["JRA"],minEarnings:12,capacity:eventId.startsWith("dirt")?16:18,...(eventId.startsWith("dirt")?{exchange:true,venue:"大井",name:{"dirt-1":"羽田盃","dirt-2":"東京ダービー","dirt-3":"ジャパンダートクラシック"}[eventId],registryCaps:{JRA:6,NAR:10}}:{}),going:"good",grade:eventId.startsWith("dirt")?"Jpn1":"G1",level:6
 }));
}
export function seriesAchievements(history){
 const seasons=new Map();
 for(const r of history){if(r.finish!==1||!r.eventId||!["G1","Jpn1"].includes(r.grade))continue;
 const key=r.age;const set=seasons.get(key)??new Set();set.add(r.eventId);seasons.set(key,set);}
 return Object.entries(SERIES).filter(([_,legs])=>[...seasons.values()].some(s=>legs.every(l=>s.has(l)))).map(([name])=>name+"-triple-crown");
}
export function dualSurfaceChampion(history){
 const wins=history.filter(r=>r.finish===1&&r.grade==="G1");
 return wins.some(r=>r.surface==="turf")&&wins.some(r=>r.surface==="dirt");
}
