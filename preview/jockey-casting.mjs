// Presentation-only virtual casting. Names from the old prototype; never feeds career RNG or skills.
export const CENTRAL=Object.freeze(["岩田望来","松山弘平","坂井瑠星","横山武史","菅原明良","西村淳也","鮫島克駿","田辺裕信","丹内祐次","津村明秀","団野大成","吉田隼人","武豊"]);
export const G1=Object.freeze(["C.ルメール","川田将雅","戸崎圭太","松山弘平","武豊","岩田望来","坂井瑠星","横山武史","団野大成","菅原明良"]);
export const LOCAL=Object.freeze(["笹川翼","矢野貴之","本田正重","町田直希","御神本訓史"]);
export const REAL_NAMES=Object.freeze([...new Set([...CENTRAL,...G1,...LOCAL])]);
function roll(seed,week,salt){let x=((seed>>>0)^Math.imul((week??0)+1,0x9e3779b1)^salt)>>>0;x=Math.imul(x^(x>>>16),0x85ebca6b);x=Math.imul(x^(x>>>13),0xc2b2ae35);return ((x^(x>>>16))>>>0)/4294967296;}
export function jockeyAssignments(history,seed=0){
 const result=new Map();let previous=null,region=null;
 for(const race of [...history].sort((a,b)=>a.week-b.week)){
  const local=race.registry==="NAR",nextRegion=local?"local":"central",pool=local?LOCAL:["G1","Jpn1"].includes(race.grade)?G1:CENTRAL;
  // Stable main rider; grade changes do not force a switch.
  if(!previous||region!==nextRegion||roll(seed,race.week,0x51f15e)>=.90){
   const candidates=pool.filter(n=>n!==previous);previous=candidates[Math.floor(roll(seed,race.week,0x2c19b7)*candidates.length)];
  }
  region=nextRegion;result.set(race.week,previous);
 }
 return result;
}
export function virtualJockeyName(race,history=[race],seed=0){return jockeyAssignments(history,seed).get(race.week)??jockeyAssignments([race],seed).get(race.week);}
