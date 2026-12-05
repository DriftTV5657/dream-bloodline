import assert from "node:assert/strict";
import {leading,bestWins,LEADING_METRICS} from "../preview/leading.mjs";
import {racePresentation,victoryPresentation,resultDelay} from "../preview/presentation.mjs";
import {emptySave,saveRun,mergeSaves} from "../preview/save.mjs";
import {FIXTURES,createRun} from "../preview/model.mjs";
let save=emptySave();
assert.deepEqual(leading(save),[]);
for(let i=0;i<24;i++){const run=createRun(FIXTURES[i%4],FIXTURES[4+Math.floor(i/4)%4],{seed:400+i,name:"検証"+i});save=saveRun(save,run);}
for(const role of ["sire","dam"]){
 for(const metric of Object.keys(LEADING_METRICS)){
 const rows=leading(save,{role,metric});
 assert.equal(rows.length,4);
 assert.equal(rows.reduce((s,r)=>s+r.count,0),24);
 assert.equal(rows.reduce((s,r)=>s+r.wins,0),save.collection.horses.reduce((s,h)=>s+h.career.wins,0));
 assert.equal(rows.reduce((s,r)=>s+r.g1,0),save.collection.horses.reduce((s,h)=>s+h.career.g1Wins,0));
 assert.ok(rows.every((r,i)=>r.rank===i+1&&(i===0||rows[i-1][metric]>=r[metric])));
 assert.ok(rows.every(r=>r.winRate>=0&&r.winRate<=100&&r.best.id));
 assert.equal(leading(save,{role,metric,query:rows[0].name})[0].rank,1);
 }
}
assert.deepEqual(leading(mergeSaves(save,save)),leading(save));
assert.throws(()=>leading(save,{metric:"prize"}));
const race={grade:"G1",eventId:"classic-2",surface:"turf",distance:2400,popularity:7,finish:1,week:73};
const frames=racePresentation(race);
assert.equal(frames.length,14);
assert.equal(frames.filter(f=>f.push).length,1);
assert.equal(frames.at(-1).push,true);
assert.equal(racePresentation(race,{mode:"simple"}).length,0);
assert.ok(racePresentation(race,{mode:"standard"}).every(f=>!f.push));
assert.ok(racePresentation(race,{sire:"父",dam:"母"}).some(f=>f.art==="pedigree"));
assert.ok(frames.reduce((n,f)=>n+f.ms,0)>10000);
assert.equal(victoryPresentation({...race,eventId:"classic-3",age:3,week:94},{history:[{eventId:"classic-1",age:3,week:66,finish:1},{eventId:"classic-2",age:3,week:73,finish:1}]}).title,"三冠達成");
assert.equal(victoryPresentation({...race,international:true}).title,"世界の頂点");
assert.deepEqual(frames,racePresentation({...race,finish:18}));
assert.deepEqual(racePresentation(race,{speed:8}),[]);
assert.deepEqual(racePresentation(race,{enabled:false}),[]);
assert.equal(racePresentation({...race,grade:"OP"}).length,7);
assert.equal(victoryPresentation(race).tag,"CHAMPION");
assert.equal(victoryPresentation({...race,grade:"G2"}).tag,"WINNER");
assert.equal(victoryPresentation({...race,finish:2}),null);
assert.equal(resultDelay(race,8,true),500);
assert.equal(resultDelay(race,1,false),650);
assert.deepEqual(bestWins([{...race,grade:"G3",week:30},{...race,grade:"Jpn1",week:40},race,{...race,finish:2}]),["G1 日本ダービー","Jpn1 日本ダービー","G3 日本ダービー"]);
console.log("24 careers, 10 ranking configurations and race presentation passed");
