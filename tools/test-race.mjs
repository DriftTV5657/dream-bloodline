import assert from "node:assert/strict";
import {simulateRace,chooseJockey} from "../engine/race.mjs";
const make=(id,v,style="front")=>({id,age:3,sex:"M",registry:"JRA",qualifyingEarnings:100,growthType:"earlyNormal",fitness:90,fatigue:0,style,optimalDistance:1800,traits:{speed:v,stamina:v,power:v,temperament:v,turf:80,dirt:30}});
const race={id:"test",season:3,minAge:3,registries:["JRA"],minEarnings:0,capacity:18,surface:"turf",distance:1800,going:"firm",month:5};
const a=make("a",90),b=make("b",35,"close"),c=make("c",65,"escape");
assert.deepEqual(simulateRace([a,b,c],race,7),simulateRace([c,a,b],race,7));
assert.throws(()=>simulateRace([a,a],race,1));
assert.throws(()=>simulateRace([a,{...b,injured:true}],race,1));
assert.equal(chooseJockey({...a,jockeyId:"x"},[{id:"x",skill:60},{id:"y",skill:90}]).id,"x");
let wins=0;
for(let i=0;i<10000;i++){
 const result=simulateRace([a,b,c],race,Math.imul(i,2654435761)>>>0).results;
 assert.deepEqual(result.map(r=>r.finish),[1,2,3]);
 assert.equal(new Set(result.map(r=>r.gate)).size,3);
 assert.equal(new Set(result.map(r=>r.popularity)).size,3);
 assert.ok(result.every((r,j)=>j===0||r.time>result[j-1].time));
 if(result[0].id==="a")wins++;
}
assert.ok(wins>9000);
console.log({races:10000,strongHorseWins:wins});
