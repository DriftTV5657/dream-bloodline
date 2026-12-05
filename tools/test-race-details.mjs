import assert from "node:assert/strict";
import {raceDetailRows} from "../preview/race-details.mjs";
const r={finish:1,finishGapSeconds:.03,marginSeconds:0,style:"close",pace:"fast",jockeyId:"fictional-a",surface:"turf",distance:2400};
const rows=Object.fromEntries(raceDetailRows(r));assert.equal(rows["着差"],"0.03秒（2着との差）");assert.equal(rows["脚質"],"追込");assert.equal(rows["競馬場"],"不明");assert.equal(rows["条件"],"芝 2400m");assert.equal(Object.fromEntries(raceDetailRows({...r,finish:2,marginSeconds:.12}))["着差"],"0.12秒（直前着順との差）");console.log("race detail checks passed");
