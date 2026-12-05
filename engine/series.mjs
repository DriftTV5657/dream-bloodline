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
const metadata={"classic-1":{"name":"皐月賞","venue":"中山","month":4,"w":15},"classic-2":{"name":"日本ダービー","venue":"東京","month":5,"w":21},"classic-3":{"name":"菊花賞","venue":"京都","month":10,"w":42},"filly-1":{"name":"桜花賞","venue":"阪神","month":4,"w":14},"filly-2":{"name":"オークス","venue":"東京","month":5,"w":20},"filly-3":{"name":"秋華賞","venue":"京都","month":10,"w":41},"spring-1":{"name":"大阪杯","venue":"阪神","month":4,"w":13},"spring-2":{"name":"天皇賞（春）","venue":"京都","month":5,"w":17},"spring-3":{"name":"宝塚記念","venue":"阪神","month":6,"w":23},"autumn-1":{"name":"天皇賞（秋）","venue":"東京","month":11,"w":43},"autumn-2":{"name":"ジャパンカップ","venue":"東京","month":11,"w":47},"autumn-3":{"name":"有馬記念","venue":"中山","month":12,"w":51},"dirt-1":{"name":"羽田盃","venue":"大井","month":4,"w":16},"dirt-2":{"name":"東京ダービー","venue":"大井","month":6,"w":22},"dirt-3":{"name":"ジャパンダートクラシック","venue":"大井","month":10,"w":39},"nhk-mile":{"name":"NHKマイルカップ","venue":"東京","month":5,"w":18},"yasuda":{"name":"安田記念","venue":"東京","month":6,"w":22},"sprinters":{"name":"スプリンターズステークス","venue":"中山","month":9,"w":38},"mile-championship":{"name":"マイルチャンピオンシップ","venue":"京都","month":11,"w":46},"queen-elizabeth":{"name":"エリザベス女王杯","venue":"京都","month":11,"w":45},"takamatsunomiya":{"name":"高松宮記念","venue":"中京","month":3,"w":12},"victoria-mile":{"name":"ヴィクトリアマイル","venue":"東京","month":5,"w":19}};
const programMinAge={"spring-3":4,yasuda:4};
export function seriesCalendar(age,registry){
 if(!["JRA","NAR"].includes(registry))return [];
 return slots.filter(([id,min,max])=>age>=min&&age<=max&&(id.startsWith("dirt")||registry==="JRA")).map(([eventId,minAge,maxAge,w,surface,distance,sex])=>({
 id:eventId+"-"+age,eventId,season:age,minAge,maxAge,programMinAge:programMinAge[eventId]??minAge,name:metadata[eventId].name,venue:metadata[eventId].venue,week:(age-2)*52+metadata[eventId].w,month:metadata[eventId].month,surface,distance,sex,registries:eventId.startsWith("dirt")?["JRA","NAR"]:["JRA"],minEarnings:12,capacity:eventId.startsWith("dirt")?16:18,...(eventId.startsWith("dirt")?{exchange:true,venue:"大井",name:{"dirt-1":"羽田盃","dirt-2":"東京ダービー","dirt-3":"ジャパンダートクラシック"}[eventId],registryCaps:{JRA:6,NAR:10}}:{}),going:"good",grade:eventId.startsWith("dirt")?"Jpn1":"G1",level:6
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
