import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
const root=resolve(process.argv[2]);
const imp=p=>import(pathToFileURL(resolve(root,p)).href);
const {syntheticCalendar,simulateCareer}=await imp("engine/career.mjs");
const {namedRaceCalendar,REAL_RACE_NAMES}=await imp("engine/real-race-calendar.mjs");
const {seriesCalendar}=await imp("engine/series.mjs"),{exchangeCalendar,localCalendar}=await imp("engine/local.mjs"),{trialCalendar}=await imp("engine/trials.mjs"),{internationalCalendar,japanRoadCalendar}=await imp("engine/international.mjs");
const {raceLabel,createRun,FIXTURES}=await imp("preview/model.mjs");
const {emptySave,saveRun,decodeSave,encodeSave}=await imp("preview/save.mjs");
const names=new Set(),classes=new Set(["DEBUT","MAIDEN","WIN","A","B","C"]);
let scheduled=0;
for(let age=2;age<=9;age++)for(const registry of ["JRA","NAR"]){
 const ordinary=syntheticCalendar(age,registry),named=[...namedRaceCalendar(age,registry),...seriesCalendar(age,registry),...exchangeCalendar(age,registry),...trialCalendar(age,registry),...japanRoadCalendar(age,registry),...internationalCalendar(age,registry)];
 assert.ok(ordinary.every(r=>classes.has(r.grade)));
 for(const r of named){const label=raceLabel(r);assert.ok(label&&!/^(G[123]|Jpn[123]|LOCAL|OP|L)$|^[a-z]+[-a-z]+$|旧版の仮想重賞|地方独自重賞/.test(label),JSON.stringify(r));assert.ok(r.minAge<=age&&r.maxAge>=age);names.add(label);scheduled++;}
 for(const r of namedRaceCalendar(age,registry)){assert.ok(REAL_RACE_NAMES.has(r.name));assert.ok(r.venue);assert.ok(r.week>=52*(age-2)&&r.week<52*(age-1));}
}
let starts=0,stakes=0;
for(let seed=1;seed<=256;seed++){
 const run=createRun(FIXTURES[seed%4],FIXTURES[4+(seed%4)],{seed,name:"番組検証"+seed});
 for(const r of run.career.history){starts++;if(!classes.has(r.grade)){stakes++;assert.ok(names.has(raceLabel(r)),JSON.stringify(r));}}
 if(seed===1){assert.ok(run.career.history.length);const save=saveRun(emptySave(),run);assert.deepEqual(decodeSave(encodeSave(save)),save);}
}
assert.ok(stakes>0);console.log(JSON.stringify({uniqueRaceNames:names.size,scheduled,careers:256,starts,stakes,unnamedStakes:0}));
