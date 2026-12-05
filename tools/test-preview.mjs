import assert from "node:assert/strict";
import {FIXTURES,SPEEDS,createRun,chooseRunRoute,timeline,resultText,isMajor,raceLabel,ROUTE_LABELS} from "../preview/model.mjs";
let checked=0;
for(let seed=1;seed<=32;seed++){
 const s=FIXTURES[(seed-1)%4],d=FIXTURES[4+Math.floor((seed-1)/4)%4];
 const run=createRun(s,d,{seed,name:"テスト産駒"});
 const initial=timeline(run);
 assert.equal(run.career.history.length,run.career.starts);
 assert.ok(initial.every((e,i)=>i===0||e.week>=initial[i-1].week));
 assert.equal(initial.filter(e=>e.kind==="race").length,run.career.starts);
 assert.ok(resultText(run).includes("テスト産駒"));
 for(const route of Object.keys(ROUTE_LABELS).filter(k=>k!=="filly"||run.foal.sex==="F")){
  const updated=chooseRunRoute(run,route);
  assert.deepEqual(updated.career.history.filter(r=>r.age===2),run.career.history.filter(r=>r.age===2));
  assert.equal(updated.route,route);
  assert.equal(updated.foal.id,run.foal.id);
  checked++;
 }
}
assert.deepEqual(SPEEDS,[1,2,4,8]);
assert.equal(isMajor({grade:"G1"}),true);
assert.equal(isMajor({grade:"OP"}),false);
assert.equal(raceLabel({eventId:"classic-2",grade:"G1"}),"日本ダービー");
assert.throws(()=>createRun(FIXTURES[0],FIXTURES[4],{seed:1,name:""}));
console.log({runs:32,routeChecks:checked});
