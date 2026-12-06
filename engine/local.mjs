// Reference: https://www.keiba.go.jp/dirtgraderace/2026/racelist/index.html
// Dates, admission thresholds and local quotas are simplified game parameters.
import {venueCandidates} from "./race-conditions.mjs";
const slots=[
 ["kawasaki-kinen","川崎記念","川崎",4,13,2100,"Jpn1",null,9,4],
 ["kashiwa","かしわ記念","船橋",4,17,1600,"Jpn1",null,9,5],
 ["sakitama","さきたま杯","浦和",3,24,1400,"Jpn1",null,9,6],
 ["teio","帝王賞","大井",4,25,2000,"Jpn1",null,9,7],
 ["nambu","南部杯","盛岡",3,40,1600,"Jpn1",null,9,10],
 ["jbc-classic","JBCクラシック","金沢",3,43,2100,"Jpn1",null,9,11],
 ["jbc-sprint","JBCスプリント","金沢",3,43,1400,"Jpn1",null,9,11],
 ["jbc-ladies","JBCレディスクラシック","金沢",3,43,1500,"Jpn1","F",9,11],
 ["tokyo-daishoten","東京大賞典","大井",3,51,2000,"G1",null,9,12],
 ["diolite","ダイオライト記念","船橋",4,9,2400,"Jpn2",null,9,3],
 ["nihon-tv","日本テレビ盃","船橋",3,38,1800,"Jpn2",null,9,9],
 ["tokyo-hai","東京盃","大井",3,40,1200,"Jpn2",null,9,10],
 ["urawa-kinen","浦和記念","浦和",3,46,2000,"Jpn2",null,9,11],
 ["empress","エンプレス杯","川崎",4,18,2100,"Jpn2","F",9,5],
 ["saga-kinen","佐賀記念","佐賀",4,6,2000,"Jpn3",null,9,2],
 ["kurofune","黒船賞","高知",4,11,1400,"Jpn3",null,9,3],
 ["mercury","マーキュリーカップ","盛岡",3,28,2000,"Jpn3",null,9,7],
 ["cluster","クラスターカップ","盛岡",3,31,1200,"Jpn3",null,9,8],
 ["hakusan","白山大賞典","金沢",3,37,2100,"Jpn3",null,9,9],
 ["february","フェブラリーS","東京",4,7,1600,"G1",null,9,2],
 ["champions","チャンピオンズC","中京",3,48,1800,"G1",null,9,12],
 ["bluebird","ブルーバードカップ","船橋",3,2,1800,"Jpn3",null,3,1],
 ["queen","クイーン賞","船橋",4,5,1800,"Jpn3","F",9,2],
 ["kumotori","雲取賞","大井",3,6,1800,"Jpn3",null,3,2],
 ["kakitsubata","かきつばた記念","名古屋",4,7,1500,"Jpn3",null,9,2],
 ["keihin","京浜盃","大井",3,11,1700,"Jpn2",null,3,3],
 ["hyogo-queen","兵庫女王盃","園田",4,12,1870,"Jpn3","F",9,4],
 ["tokyo-sprint","東京スプリント","大井",4,14,1200,"Jpn3",null,9,4],
 ["nagoya-gp","名古屋グランプリ","名古屋",4,17,2100,"Jpn2",null,9,5],
 ["hyogo-champ","兵庫チャンピオンシップ","園田",3,17,1400,"Jpn2",null,3,5],
 ["kanto-oaks","関東オークス","川崎",3,23,2100,"Jpn2","F",3,6],
 ["sparking-ladies","スパーキングレディーカップ","川崎",3,26,1600,"Jpn3","F",9,7],
 ["hokkaido-sprint","北海道スプリントカップ","門別",3,32,1200,"Jpn3",null,3,8],
 ["breeders-gold","ブリーダーズゴールドカップ","門別",3,34,2000,"Jpn3","F",9,8],
 ["kozukata","不来方賞","盛岡",3,34,2000,"Jpn2",null,3,9],
 ["summer-champ","サマーチャンピオン","佐賀",3,35,1400,"Jpn3",null,9,9],
 ["oval","オーバルスプリント","浦和",3,37,1400,"Jpn3",null,9,9],
 ["marine","マリーンカップ","船橋",3,39,1800,"Jpn3","F",3,10],
 ["ladies-prelude","レディスプレリュード","大井",3,39,1800,"Jpn2","F",9,10],
 ["edelweiss","エーデルワイス賞","門別",2,43,1200,"Jpn3","F",2,10],
 ["jbc-juvenile","JBC2歳優駿","門別",2,43,1800,"Jpn3",null,2,11],
 ["hyogo-junior","兵庫ジュニアグランプリ","園田",2,47,1400,"Jpn2",null,2,11],
 ["nagoya-daishoten","名古屋大賞典","名古屋",3,50,2000,"Jpn3",null,9,12],
 ["hyogo-gold","兵庫ゴールドトロフィー","園田",3,51,1400,"Jpn3",null,9,12]
];
export function exchangeCalendar(age,registry){
 if(!["JRA","NAR"].includes(registry)||age<2||age>9)return [];
 return slots.filter(s=>age>=s[3]&&age<=s[8]).map(([eventId,name,venue,minAge,w,distance,grade,sex,maxAge,month])=>{
 const level=grade.endsWith("1")?6:grade.endsWith("2")?5:4;
 return {id:eventId+"-"+age,eventId,name,venue,exchange:true,season:age,minAge,maxAge,week:(age-2)*52+w,month,surface:"dirt",distance,grade,level,sex,registries:["JRA","NAR"],minEarnings:level===6?12:level===5?8:5,capacity:16,registryCaps:{JRA:venue==="東京"||venue==="中京"?12:8,NAR:venue==="東京"||venue==="中京"?4:8},going:"good"};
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
 for(let w=0;w<52;w++)for(const distance of [1000,1200,1300,1400,1500,1600,1700,1800,1870,1900,2000,2100,2400]){
 const week=(age-2)*52+w,base={season:age,minAge:age,maxAge:age,week,month:Math.floor(w*12/52)+1,surface:"dirt",distance,registries:["NAR"],capacity:12,going:"good",minEarnings:0,venue:"地方"};
 if(!venueCandidates("NAR",base.month,"dirt",distance).length)continue;
 for(const cls of ["C","B","A"])out.push({...base,id:["local",age,w,distance,cls].join("-"),name:cls+"級",localClass:cls,grade:cls,level:cls==="C"?1:cls==="B"?2:3});
 }
 return out;
}
