// 2026 JRA monthly meeting candidates: https://www.jra.go.jp/keiba/program/2026/pdf/nittei.pdf
// NAR seasonal patterns: https://www.keiba.go.jp/beginner/index.html
// Monthly approximation, not a day-by-day schedule. Flat racing only.
import {mixSeed} from "./genetics.mjs";
const JRA_MONTH=[
 ["中山","京都","小倉","東京"],["東京","京都","小倉","中山","阪神"],
 ["中山","阪神","中京","小倉"],["中山","阪神","福島","東京","京都"],
 ["東京","京都","新潟"],["東京","阪神","函館","福島","小倉"],
 ["福島","小倉","函館","新潟","中京","札幌"],["新潟","中京","札幌"],
 ["中山","阪神","札幌"],["東京","京都","新潟"],["東京","京都","福島"],["中山","阪神","中京"]
];
const commonLocal=["浦和","船橋","大井","川崎","笠松","名古屋","高知","佐賀","園田"];
const NAR_MONTH=Array.from({length:12},(_,i)=>{const m=i+1;return [...commonLocal.filter(v=>m!==2||v!=="園田"),...(m<=3?["姫路"]:[]),...(m>=4&&m<=11?["門別"]:[]),...(m>=3?["金沢","水沢"]:m===1?["水沢"]:[]),...(m>=5&&m<=11?["盛岡"]:[])];});
// Conservative list of usable flat-race distances (not every course layout).
const JRA_COURSES={
 "札幌":{turf:[1200,1800,2000,2600],dirt:[1700,2400]},
 "函館":{turf:[1200,1800,2000,2600],dirt:[1700,2400]},
 "福島":{turf:[1200,1800,2000,2600],dirt:[1700,2400]},
 "新潟":{turf:[1000,1200,1400,1600,1800,2000,2200,2400],dirt:[1200,1800]},
 "東京":{turf:[1400,1600,1800,2000,2400],dirt:[1300,1400,1600,2100]},
 "中山":{turf:[1200,1600,1800,2000,2200,2500],dirt:[1200,1800,2400]},
 "中京":{turf:[1200,1400,1600,2000,2200],dirt:[1200,1400,1800,1900]},
 "京都":{turf:[1200,1400,1600,1800,2000,2200,2400,3000,3200],dirt:[1200,1400,1800,1900]},
 "阪神":{turf:[1200,1400,1600,1800,2000,2200,2400,3000,3200],dirt:[1200,1400,1800,2000]},
 "小倉":{turf:[1200,1800,2000,2600],dirt:[1700,2400]}
};
const NAR_COURSES={"門別":[1000,1200,1700,1800,2000],"盛岡":[1000,1200,1400,1600,1800,2000],"水沢":[1300,1400,1600,1800,1900,2000],"浦和":[800,1400,1500,2000],"船橋":[1000,1200,1500,1600,1700,1800,2200,2400],"大井":[1000,1200,1400,1600,1700,1800,2000,2400],"川崎":[900,1400,1500,1600,2000,2100],"金沢":[900,1400,1500,1700,1900,2000,2100],"笠松":[800,1400,1600,1800,1900],"名古屋":[920,1500,1700,2000,2100],"園田":[820,1230,1400,1700,1870,2400],"姫路":[800,1400,1500,1800,2000],"高知":[800,1300,1400,1600,1900,2400],"佐賀":[900,1300,1400,1750,1800,1860,2000]};
export function meetingVenues(registry,month){return [...(registry==="NAR"?NAR_MONTH:JRA_MONTH)[month-1]??[]];}
export function venueCandidates(registry,month,surface,distance){
 return meetingVenues(registry,month).filter(v=>registry==="NAR"?surface==="dirt"&&NAR_COURSES[v]?.includes(distance):JRA_COURSES[v]?.[surface]?.includes(distance));
}
export const GOING_LABELS=Object.freeze({firm:"良",good:"良",soft:"稍重",heavy:"重",sloppy:"不良"});
function draw(seed,week,salt){return mixSeed(((seed>>>0)^Math.imul(week+1,0x9e3779b9)^salt)>>>0)/4294967296;}
export function raceConditions(r,registry,seed){
 const named=r.venue&&r.venue!=="地方";
 const candidates=named?null:venueCandidates(registry,r.month,r.surface,r.distance);
 if(!named&&!candidates.length)throw Error("開催場候補がありません: "+r.id);
 const venue=named?r.venue:candidates[Math.floor(draw(seed,r.week,0x783e91)*candidates.length)];
 const x=draw(seed,r.week,0xe0f1a3),going=x<.70?"good":x<.88?"soft":x<.97?"heavy":"sloppy";
 return {...r,venue,going};
}
