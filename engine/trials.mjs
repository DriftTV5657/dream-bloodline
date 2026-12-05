// Simplified 2026 JRA-inspired trial mapping; weeks and earnings are game values.
// Source: https://www.jra.go.jp/keiba/program/2026/pdf/bangumi_ippan.pdf
const metadata={"yayoi":{"name":"弥生賞ディープインパクト記念","venue":"中山","month":3,"w":9},"spring-stakes":{"name":"スプリングステークス","venue":"中山","month":3,"w":10},"aoba":{"name":"青葉賞","venue":"東京","month":4,"w":16},"kobe":{"name":"神戸新聞杯","venue":"阪神","month":9,"w":37},"st-lite":{"name":"セントライト記念","venue":"中山","month":9,"w":36},"tulip":{"name":"チューリップ賞","venue":"阪神","month":3,"w":8},"fillies-review":{"name":"フィリーズレビュー","venue":"阪神","month":3,"w":9},"flora":{"name":"フローラステークス","venue":"東京","month":4,"w":16},"rose":{"name":"ローズステークス","venue":"阪神","month":9,"w":36},"shion":{"name":"紫苑ステークス","venue":"中山","month":9,"w":35},"nzt":{"name":"ニュージーランドトロフィー","venue":"中山","month":4,"w":14},"churchill-downs":{"name":"チャーチルダウンズカップ","venue":"阪神","month":4,"w":13}};
const trials=[
 ["yayoi","classic-1",9,2000,"G2",3],["spring-stakes","classic-1",10,1800,"G2",3],
 ["aoba","classic-2",17,2400,"G2",2],
 ["kobe","classic-3",37,2400,"G2",3],["st-lite","classic-3",36,2200,"G2",3],
 ["tulip","filly-1",8,1600,"G2",3,"F"],["fillies-review","filly-1",9,1400,"G2",3,"F"],
 ["flora","filly-2",16,2000,"G2",2,"F"],["rose","filly-3",35,1800,"G2",3,"F"],["shion","filly-3",34,2000,"G2",3,"F"],
 ["nzt","nhk-mile",14,1600,"G2",3],["churchill-downs","nhk-mile",13,1600,"G3",3]
];
export function trialCalendar(age,registry){
 if(age!==3||registry!=="JRA")return [];
 return trials.map(([eventId,target,w,distance,grade,places,sex])=>({id:eventId+"-3",eventId,trialFor:target,priorityPlaces:places,season:3,minAge:3,maxAge:3,name:metadata[eventId].name,venue:metadata[eventId].venue,week:52+metadata[eventId].w,month:metadata[eventId].month,surface:"turf",distance,sex,registries:["JRA"],minEarnings:1,capacity:18,going:"good",grade,level:grade==="G2"?5:4}));
}
export function awardPriority(h,r,finish,calendar){
 if(!Number.isInteger(finish)||finish<1)return h;
 const link=r.trialFor?[r.trialFor,r.priorityPlaces]:r.eventId==="classic-1"?["classic-2",5]:r.eventId==="filly-1"?["filly-2",5]:null;
 if(!link||finish>link[1]||!h.wins||h.registry!=="JRA")return h;
 const target=calendar.find(t=>t.eventId===link[0]&&t.season===r.season&&t.week>r.week);
 if(!target)return h;
 const entries=(h.priorityEntries??[]).filter(p=>p.raceId!==target.id);
 return {...h,priorityEntries:[...entries,{raceId:target.id,season:target.season,earnedWeek:r.week,sourceRaceId:r.id}]};
}
export function chooseTrial(h,pool,calendar,week,route){
 if(h.age!==3||h.registry!=="JRA"||!h.wins)return null;
 const targets=route==="filly"?["filly-1","filly-2","filly-3"]:route==="classic"?["classic-1","classic-2","classic-3"]:route==="mile"?["nhk-mile"]:[];
 return pool.filter(r=>r.trialFor&&targets.includes(r.trialFor)&&r.week<=week+10).filter(r=>{
 const t=calendar.find(x=>x.eventId===r.trialFor&&x.week>r.week&&(!x.sex||x.sex===h.sex));
 return t&&!(h.priorityEntries??[]).some(p=>p.raceId===t.id&&p.season===t.season)&&h.qualifyingEarnings<t.minEarnings;
 }).sort((a,b)=>a.week-b.week||String(a.id).localeCompare(String(b.id)))[0]??null;
}
