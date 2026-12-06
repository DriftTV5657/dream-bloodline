// Synthetic race model; all coefficients are provisional game values.
import {seededRandom} from "./genetics.mjs";
import {racePerformance} from "./condition.mjs";
import {eligibility} from "./race-eligibility.mjs";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const styles=["escape","front","stalk","close"];
const round=(v,d=2)=>Number(v.toFixed(d));
function validate(h){
 if(!h.id||!styles.includes(h.style)||!h.traits||!["speed","stamina","power","temperament","turf","dirt"].every(k=>Number.isFinite(h.traits[k])&&h.traits[k]>=0&&h.traits[k]<=100))throw Error("invalid runner");
 if(!Number.isFinite(h.fitness)||!Number.isFinite(h.fatigue))throw Error("invalid condition");
}
export function chooseJockey(h,jockeys){
 const available=jockeys.filter(j=>j.available!==false&&j.id&&Number.isFinite(j.skill)&&j.skill>=0&&j.skill<=100);
 return available.find(j=>j.id===h.jockeyId)??available.sort((a,b)=>b.skill-a.skill||String(a.id).localeCompare(String(b.id)))[0]??null;
}
export function simulateRace(runners,race,seed){
 if(!["turf","dirt"].includes(race.surface)||!Number.isFinite(race.distance)||race.distance<800||race.distance>4000||!["firm","good","soft","heavy","sloppy"].includes(race.going)||!Number.isInteger(race.month)||race.month<1||race.month>12)throw Error("invalid race");
 if(!Array.isArray(runners)||runners.length<2||!Number.isInteger(race.capacity)||runners.length>race.capacity||new Set(runners.map(h=>h.id)).size!==runners.length)throw Error("invalid field");
 const rng=seededRandom(seed);
 const noise=()=> (rng()+rng()+rng()-1.5)*12;
 const field=[...runners].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
 field.forEach(h=>{validate(h);if(h.deregistered||!eligibility(h,race).eligible)throw Error("ineligible runner");});
 const gates=field.map((_,i)=>i+1);
 for(let i=gates.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[gates[i],gates[j]]=[gates[j],gates[i]];}
 const leaders=field.filter(h=>h.style==="escape").length;
 const pace=clamp((leaders-1)*.32+field.filter(h=>h.style==="front").length/field.length*.4+(rng()-.5)*.6,-1,1);
 const paceLabel=pace>.35?"fast":pace<-.25?"slow":"medium";
 const wet={firm:0,good:.2,soft:.65,heavy:1,sloppy:1.25}[race.going];
 const long=clamp((race.distance-1200)/2000,0,1);
 const entries=field.map((h,i)=>{
  const t=h.traits, jockey=clamp(h.jockeySkill??50,0,100), affinity=clamp(h.jockeyAffinity??50,0,100);
  const ability=t.speed*(.57-.22*long)+t.stamina*(.18+.22*long)+t.power*.15+t.temperament*.10;
  const surface=t[race.surface], optimal=Number.isFinite(h.optimalDistance)?h.optimalDistance:1800;
  const distancePenalty=Math.min(22,Math.abs(optimal-race.distance)/100);
  const base=racePerformance(h,ability,race.month)+(surface-50)*.24-distancePenalty+wet*(t.power-55)*.12+(jockey-50)*.08+(affinity-50)*.04;
  const styleFactor={escape:-6,front:-3,stalk:3,close:6}[h.style];
  const gatePenalty=["escape","front"].includes(h.style)?(gates[i]-1)/field.length*1.4:0;
  const score=base+pace*styleFactor-gatePenalty+noise();
  return {id:h.id,gate:gates[i],style:h.style,base,score,closing:clamp(35.5-(t.speed-50)*.035-(t.stamina-50)*long*.015+wet*1.2+pace*(h.style==="escape"?.5:-.3)+noise()*.045,29,44)};
 });
 const popularity=[...entries].sort((a,b)=>b.base-a.base||String(a.id).localeCompare(String(b.id)));
 const popular=new Map(popularity.map((e,i)=>[e.id,i+1]));
 entries.sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id)));
 const winnerTime=race.distance/(15.8+clamp(entries[0].score,0,110)*.018)+wet*race.distance/1800;
 const results=entries.map((e,i)=>{
  const gap=i===0?0:Math.max(.01,(entries[i-1].score-e.score)*.095);
  return {id:e.id,finish:i+1,gate:e.gate,popularity:popular.get(e.id),style:e.style,marginSeconds:round(gap),last3F:round(e.closing,1),time:0};
 });
 let elapsed=round(winnerTime);
 for(const r of results){elapsed=round(elapsed+r.marginSeconds);r.time=elapsed;}
 return {seed,pace:paceLabel,paceIndex:round(pace),results};
}
