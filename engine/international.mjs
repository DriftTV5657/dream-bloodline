// Simplified international game calendar; not official entry or invitation rules.
// References: kentuckyderby.com/prep-races/how-it-works/ ; IFHA Arc 2026 ; Emirates Racing Authority UAE Derby.
const names={"dubai-turf":"ドバイターフ","dubai-dirt":"ドバイワールドカップ","europe-mile":"クイーンアンステークス","europe-classic":"凱旋門賞","america-dirt":"ブリーダーズカップクラシック","america-turf":"ブリーダーズカップターフ","hongkong-mile":"香港マイル","hongkong-cup":"香港カップ","uae-derby":"UAEダービー","kentucky-derby":"ケンタッキーダービー",arc:"凱旋門賞"};
const venues={"dubai-turf":"メイダン","dubai-dirt":"メイダン","europe-mile":"アスコット","america-dirt":"キーンランド","america-turf":"キーンランド","hongkong-mile":"シャティン","hongkong-cup":"シャティン","uae-derby":"メイダン","kentucky-derby":"チャーチルダウンズ",arc:"パリロンシャン"};
const events=[["dubai-turf","Dubai","turf",1800,12],["dubai-dirt","Dubai","dirt",2000,12],["europe-mile","Europe","turf",1600,24],["europe-classic","Europe","turf",2400,39],["america-dirt","USA","dirt",2000,43],["america-turf","USA","turf",2400,43],["hongkong-mile","Hong Kong","turf",1600,48],["hongkong-cup","Hong Kong","turf",2000,48]];
export function internationalCalendar(age,registry){
 if(age<3||age>9||!["JRA","NAR"].includes(registry))return [];
 const make=([eventId,region,surface,distance,w,minAge=4,maxAge=9,grade="G1",minEarnings=12])=>({id:eventId+"-"+age,eventId,name:names[eventId],venue:venues[eventId],region,international:true,season:age,minAge,maxAge,week:(age-2)*52+w,month:Math.floor(w*12/52)+1,surface,distance,registries:[registry],minEarnings,capacity:eventId==="kentucky-derby"?20:16,going:"good",grade,level:grade==="G2"?5:6});
 const special=[["uae-derby","Dubai","dirt",1900,12,3,3,"G2",5],["kentucky-derby","USA","dirt",2012,18,3,3,"G1",0],["arc","France","turf",2400,40,3,9,"G1",12]];
 return [...(age>=4?events.filter(e=>e[0]!=="europe-classic").map(make):[]),...special.filter(e=>age>=e[5]&&age<=e[6]).map(make)];
}
export function japanRoadCalendar(age,registry){
 if(registry!=="JRA"||![2,3].includes(age))return [];
 const slots=age===2?[["cattleya",47,1600,10],["zen-nippon",50,1600,20]]:[["hyacinth",7,1600,30],["fukuryu",12,1800,40]];
 return slots.map(([eventId,w,distance,roadPoints])=>({id:eventId+"-"+age,eventId,name:({cattleya:"カトレアステークス","zen-nippon":"全日本2歳優駿",hyacinth:"ヒヤシンスステークス",fukuryu:"伏竜ステークス"})[eventId],venue:({"zen-nippon":"川崎",cattleya:"東京",hyacinth:"東京",fukuryu:"中山"})[eventId],roadPoints,season:age,minAge:age,maxAge:age,week:(age-2)*52+w,month:Math.floor(w*12/52)+1,surface:"dirt",registries:["JRA"],minEarnings:1,capacity:16,going:"good",grade:eventId==="zen-nippon"?"Jpn1":eventId==="hyacinth"?"L":"OP",level:eventId==="zen-nippon"?6:3,distance}));
}
export function derbyPoints(history){
 return history.filter(r=>r.roadPoints&&r.age<=3&&r.finish<=5).reduce((n,r)=>n+Math.floor(r.roadPoints*[1,.5,.3,.2,.1][r.finish-1]),0);
}
// A simplified invitation proxy, NOT the actual Japan/European-Middle East Road leaderboard.
export function derbyInvited(history){
 return history.some(r=>r.eventId==="uae-derby"&&r.age===3&&r.finish===1)||derbyPoints(history)>=40;
}
export function linkedDerbyTrip(h,r,history){
 const last=history.at(-1);
 return r.eventId==="kentucky-derby"&&last?.eventId==="uae-derby"&&last.finish===1&&r.week-last.week>=5&&h.durability>=65;
}
export function canTravel(h,r,history){
 if(!r.international||h.age<r.minAge||h.age>r.maxAge||h.retired||h.injured||h.deregistered||h.fatigue>35||h.qualifyingEarnings<r.minEarnings||(h.traits?.[r.surface]??0)<65||Math.abs(h.optimalDistance-r.distance)>500)return false;
 const linked=linkedDerbyTrip(h,r,history);
 if(r.eventId==="kentucky-derby"&&!derbyInvited(history))return false;
 if(r.eventId==="uae-derby"&&!history.some(x=>x.surface==="dirt"&&x.finish===1&&["L","OP","G3","G2","G1","Jpn1","Jpn2","Jpn3"].includes(x.grade)))return false;
 if(!["uae-derby","kentucky-derby"].includes(r.eventId)&&h.gradedWins<1)return false;
 if(r.eventId==="arc"&&h.age===3&&!history.some(x=>x.age===3&&x.surface==="turf"&&x.finish<=3&&x.grade==="G1"))return false;
 return (!history.some(x=>x.international&&x.age===h.age)||linked)&&(h.lastRaceWeek==null||r.week-h.lastRaceWeek>=(linked?5:r.eventId==="kentucky-derby"||r.eventId==="uae-derby"?6:10));
}
export function travelCost(h){return {...h,fatigue:Math.min(100,h.fatigue+12)};}
