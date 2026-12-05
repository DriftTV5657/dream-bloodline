import assert from "node:assert/strict";
import {ageAppropriate} from "../engine/age-policy.mjs";
import {eligibility} from "../engine/race-eligibility.mjs";
import {seriesCalendar} from "../engine/series.mjs";
import {syntheticCalendar} from "../engine/career.mjs";
import {planRotation} from "../engine/rotation.mjs";

const h={id:"test",age:3,sex:"M",registry:"JRA",qualifyingEarnings:12,gradedWins:1,observed:{distance:2200},fatigue:0};
const events=seriesCalendar(3,"JRA");
const byId=id=>events.find(r=>r.eventId===id);
const takarazuka=byId("spring-3"),yasuda=byId("yasuda");
assert.equal(eligibility(h,takarazuka).eligible,true);
assert.equal(ageAppropriate(h,takarazuka),false);
assert.equal(ageAppropriate(h,yasuda),false);
assert.equal(ageAppropriate({...h,age:4},seriesCalendar(4,"JRA").find(r=>r.eventId==="spring-3")),true);
assert.equal(ageAppropriate(h,byId("nhk-mile")),true);
assert.equal(ageAppropriate(h,byId("classic-1")),true);
for(const id of ["autumn-1","autumn-2","autumn-3","sprinters","mile-championship"]){
 assert.equal(ageAppropriate(h,byId(id)),true);
 assert.equal(ageAppropriate({...h,gradedWins:0},byId(id)),false);
}
assert.equal(ageAppropriate(h,byId("dirt-1")),true);
assert.equal(syntheticCalendar(3,"JRA").some(r=>r.level===6),false);
assert.equal(syntheticCalendar(3,"NAR").some(r=>r.level===6),false);
assert.equal(syntheticCalendar(3,"JRA").some(r=>r.level===4),true);
const older={...h,routeDecision:{mode:"manual",route:"older"}};
const prep={id:"prep",minAge:3,maxAge:3,season:3,registries:["JRA"],minEarnings:5,capacity:18,surface:"turf",distance:2000,grade:"G3",month:5,week:72};
assert.equal(planRotation(older,[takarazuka,prep],68).target.id,"prep");
assert.equal(planRotation(older,[takarazuka],68).target,null);
const miler={...h,routeDecision:{mode:"manual",route:"mile"}};
assert.equal(planRotation(miler,[yasuda,byId("nhk-mile")],65).target.id,byId("nhk-mile").id);
console.log("Age-policy and rotation regression assertions passed");
