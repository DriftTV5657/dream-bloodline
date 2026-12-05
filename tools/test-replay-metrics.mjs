import assert from "node:assert/strict";
import {FIXTURES,createRun,chooseRunRoute} from "../preview/model.mjs";
import {replayParams,replayFromParams} from "../preview/replay-link.mjs";
import {estimateSectionals,estimateOdds} from "../preview/race-metrics.mjs";
const run=chooseRunRoute(createRun(FIXTURES[0],FIXTURES[4],{seed:123,name:"共有テスト"}),"mile");
assert.deepEqual(replayFromParams(replayParams(run)).career,run.career);assert.throws(()=>replayFromParams("v=bad"));assert.equal(replayParams({...run,sire:{id:"review-s"}}),null);
const s=estimateSectionals({distance:1700,time:104.32,last3F:34.5});assert.equal(s.reduce((a,b)=>a+b.distance,0),1700);assert.equal(Math.round(s.reduce((a,b)=>a+b.seconds,0)*100),10432);assert.equal(Math.round(s.slice(-3).reduce((a,b)=>a+b.seconds,0)*100),3450);assert.ok(estimateOdds(1,18)<estimateOdds(18,18));assert.equal(estimateOdds(0,18),null);
console.log("replay and estimated metrics tests passed");
