// Reference: https://www.keiba.go.jp/dirtgraderace/2026/racelist/index.html
// Dates, admission thresholds and local quotas are simplified game parameters.
const slots=[
 ["kawasaki-kinen","川崎記念","川崎",4,14,2100,"Jpn1"],
 ["kashiwa","かしわ記念","船橋",4,18,1600,"Jpn1"],
 ["sakitama","さきたま杯","浦和",3,25,1400,"Jpn1"],
 ["teio","帝王賞","大井",4,26,2000,"Jpn1"],
 ["nambu","南部杯","盛岡",3,40,1600,"Jpn1"],
 ["jbc-classic","JBCクラシック","金沢",3,44,2100,"Jpn1"],
 ["jbc-sprint","JBCスプリント","金沢",3,44,1400,"Jpn1"],
 ["jbc-ladies","JBCレディスクラシック","金沢",3,44,1500,"Jpn1","F"],
 ["tokyo-daishoten","東京大賞典","大井",3,51,2000,"G1"],
 ["diolite","ダイオライト記念","船橋",4,10,2400,"Jpn2"],
 ["nihon-tv","日本テレビ盃","船橋",3,39,1800,"Jpn2"],
 ["tokyo-hai","東京盃","大井",3,40,1200,"Jpn2"],
 ["urawa-kinen","浦和記念","浦和",3,47,2000,"Jpn2"],
 ["empress","エンプレス杯","川崎",4,19,2100,"Jpn2","F"],
 ["saga-kinen","佐賀記念","佐賀",4,6,2000,"Jpn3"],
 ["kurofune","黒船賞","高知",4,12,1400,"Jpn3"],
 ["mercury","マーキュリーカップ","盛岡",3,29,2000,"Jpn3"],
 ["cluster","クラスターカップ","盛岡",3,32,1200,"Jpn3"],
 ["hakusan","白山大賞典","金沢",3,37,2100,"Jpn3"],
 ["february","フェブラリーS","東京",4,7,1600,"G1"],
 ["champions","チャンピオンズC","中京",3,48,1800,"G1"]
];
export function exchangeCalendar(age,registry){
 if(!["JRA","NAR"].includes(registry)||age<3||age>9)return [];
 return slots.filter(s=>age>=s[3]).map(([eventId,name,venue,minAge,w,distance,grade,sex])=>{
 const level=grade.endsWith("1")?6:grade.endsWith("2")?5:4;
 return {id:eventId+"-"+age,eventId,name,venue,exchange:true,season:age,minAge,maxAge:9,week:(age-2)*52+w,month:Math.floor(w*12/52)+1,surface:"dirt",distance,grade,level,sex,registries:["JRA","NAR"],minEarnings:level===6?12:level===5?8:5,capacity:16,registryCaps:{JRA:venue==="東京"||venue==="中京"?12:8,NAR:venue==="東京"||venue==="中京"?4:8},going:"good"};
 });
}
export function localClass(h){
 const wins=h.localWins??0;
 return wins>=6?"A":wins>=3?"B":"C";
}
export function localRaceAllowed(h,r){
 if(!r.localClass)return true;
 return r.localClass===localClass(h)&&!h.hasG1Win;
}
export function localCalendar(age,registry){
 if(registry!=="NAR"||age<3||age>9)return [];
 const out=[];
 for(let w=0;w<52;w++)for(const distance of [1200,1400,1600,1800,2000,2400]){
 const week=(age-2)*52+w,base={season:age,minAge:age,maxAge:age,week,month:Math.floor(w*12/52)+1,surface:"dirt",distance,registries:["NAR"],capacity:12,going:"good",minEarnings:0,venue:"地方"};
 for(const cls of ["C","B","A"])out.push({...base,id:["local",age,w,distance,cls].join("-"),name:cls+"級条件戦",localClass:cls,grade:cls,level:cls==="C"?1:cls==="B"?2:3});
 if(w%5===0)out.push({...base,id:["local-stakes",age,w,distance].join("-"),name:"地方独自重賞",grade:"LOCAL",level:4,minEarnings:5,localStakes:true});
 }
 return out;
}
