import assert from "node:assert/strict";
import {racePresentation,liveRaceTotals,resultDelay} from "../preview/presentation.mjs";
import {raceNarration} from "../preview/narration.mjs";
const r={grade:"MAIDEN",age:3,month:4,week:65,surface:"turf",distance:1800,popularity:3,finish:1};
const frames=racePresentation(r);assert.equal(frames.length,7);assert.deepEqual(frames.map(f=>f.tag),["出走情報","GATE OPEN","RACE ON","道中","FINAL CORNER","FINAL STRETCH","FINISH"]);assert.deepEqual(frames,racePresentation({...r,finish:12}));assert.deepEqual(racePresentation(r,{speed:8}),[]);assert.deepEqual(racePresentation(r,{mode:"simple"}),[]);assert.ok(resultDelay(r,1,true)>1000);assert.ok(raceNarration(r,"result",{horse:"試験馬"}).includes("先頭"));
const major={...r,grade:"G1"};assert.ok(racePresentation(major).some(f=>f.cls.includes("heat-gold")));assert.deepEqual(racePresentation(major),racePresentation({...major,finish:18}));assert.deepEqual(liveRaceTotals([r,major,{...major,finish:2}]),{starts:3,wins:2,g1:1,g2:0,g3:0});console.log("every-race presentation and scoreboard passed");
