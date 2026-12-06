// Presentation-only virtual casting. Names from the old prototype; never feeds career RNG or skills.
export const CENTRAL=Object.freeze(["岩田望来","松山弘平","坂井瑠星","横山武史","菅原明良","西村淳也","鮫島克駿","田辺裕信","丹内祐次","津村明秀","団野大成","吉田隼人","武豊"]);
export const G1=Object.freeze(["C.ルメール","川田将雅","戸崎圭太","松山弘平","武豊","岩田望来","坂井瑠星","横山武史","団野大成","菅原明良"]);
const LEGACY_LOCAL=Object.freeze(["笹川翼","矢野貴之","本田正重","町田直希","御神本訓史"]);
// Independently listed jockey names and affiliations, 2026 NAR jockeys championship and regional listings.
// https://www.keiba.go.jp/raceseries/2026jcs/ranking.html
// https://www.keiba.go.jp/KeibaWeb/DataRoom/RiderLeading
export const LOCAL_REGIONS=Object.freeze(Object.fromEntries(Object.entries({
 "北海道":["石川倭","桑村真明","宮内勇樹","岩橋勇二","服部茂史","藤田凌駕","小川悠汰"],
 "岩手":["山本聡哉","村上忍","山本政聡","高松亮","高橋悠里","山本聡紀"],
 "南関東":["笹川翼","矢野貴之","本田正重","町田直希","御神本訓史","中山遥人","野畑凌","藤本現暉","安藤洋一","藤田凌","吉井章","達城龍次","谷内貫太","山本大翔"],
 "金沢":["中島龍也","松戸政也","田知弘久","米倉知","甲賀弘隆"],
 "笠松":["渡邊竜也","筒井勇介","藤原幹生","松本一心"],
 "愛知":["望月洵輝","丸野勝虎","小笠原羚"],
 "兵庫":["吉村智洋","小牧太","佐々木世麗","笹田知宏","川原正一","大山真吾","新庄海誠","小谷哲平"],
 "高知":["永森大智","赤岡修次","岡村卓弥","近藤翔月","城野慈尚","阿部基嗣"],
 "佐賀":["飛田愛斗","石川慎将","山口勲","出水拓人","長谷川蓮"]
}).map(([k,v])=>[k,Object.freeze(v)])));
export const LOCAL=Object.freeze(Object.values(LOCAL_REGIONS).flat());
export const REAL_NAMES=Object.freeze([...new Set([...CENTRAL,...G1,...LOCAL])]);
const VENUE_REGION=Object.freeze({"門別":"北海道","盛岡":"岩手","水沢":"岩手","浦和":"南関東","船橋":"南関東","大井":"南関東","川崎":"南関東","金沢":"金沢","笠松":"笠松","名古屋":"愛知","園田":"兵庫","姫路":"兵庫","高知":"高知","佐賀":"佐賀"});
export function riderRegion(r,seed=0){if(r.registry!=="NAR")return "central";const regions=Object.keys(LOCAL_REGIONS);return VENUE_REGION[r.venue]??regions[Math.floor(roll(seed,0,0x6972a1)*regions.length)];}

function roll(seed,week,salt){let x=((seed>>>0)^Math.imul((week??0)+1,0x9e3779b1)^salt)>>>0;x=Math.imul(x^(x>>>16),0x85ebca6b);x=Math.imul(x^(x>>>13),0xc2b2ae35);return ((x^(x>>>16))>>>0)/4294967296;}
function legacyAssignments(history,seed=0){
 const result=new Map();let previous=null,region=null;
 for(const race of [...history].sort((a,b)=>a.week-b.week)){
  const local=race.registry==="NAR",nextRegion=local?"local":"central",pool=local?LEGACY_LOCAL:["G1","Jpn1"].includes(race.grade)?G1:CENTRAL;
  // Stable main rider; grade changes do not force a switch.
  if(!previous||region!==nextRegion||roll(seed,race.week,0x51f15e)>=.90){
   const candidates=pool.filter(n=>n!==previous);previous=candidates[Math.floor(roll(seed,race.week,0x2c19b7)*candidates.length)];
  }
  region=nextRegion;result.set(race.week,previous);
 }
 return result;
}

export function jockeyAssignments(history,seed=0){
 const result=new Map();let previous=null,region=null;
 for(const race of [...history].sort((a,b)=>a.week-b.week)){
  const nextRegion=riderRegion(race,seed),pool=nextRegion==="central"?["G1","Jpn1"].includes(race.grade)?G1:CENTRAL:LOCAL_REGIONS[nextRegion];
  if(!previous||region!==nextRegion||roll(seed,race.week,0x51f15e)>=.90){
   const candidates=pool.filter(n=>n!==previous);previous=candidates[Math.floor(roll(seed,race.week,0x2c19b7)*candidates.length)];
  }
  region=nextRegion;result.set(race.week,previous);
 }
 return result;
}
// Save actual presentation casting for newly generated careers; existing saved records retain their previous casting.
export function castCareer(career,seed=0){
 const assignments=jockeyAssignments(career.history,seed);
 return {...career,history:career.history.map(r=>({...r,displayJockey:assignments.get(r.week)}))};
}
export function virtualJockeyName(race,history=[race],seed=0){
 if(REAL_NAMES.includes(race.displayJockey))return race.displayJockey;
 return legacyAssignments(history,seed).get(race.week)??legacyAssignments([race],seed).get(race.week);
}
