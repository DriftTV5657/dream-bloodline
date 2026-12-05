import assert from "node:assert/strict";
import {breed,pedigreeCrosses,TRAITS} from "../engine/genetics.mjs";
const make=(id,sex,n)=>({id,sex,traits:Object.fromEntries(TRAITS.map(t=>[t,n])),growthType:"late"});
const s=make("s","M",35),d=make("d","F",35);
assert.deepEqual(breed(s,d,{seed:1}),breed(s,d,{seed:1}));
assert.throws(()=>breed(d,s,{seed:1}));
assert.throws(()=>breed(s,d,{seed:-1}));
assert.equal(pedigreeCrosses("s","d",()=>null).incomplete,true);
const nodes={s:{sireId:"x"},d:{sireId:"x"},x:{}};
const p=pedigreeCrosses("s","d",id=>nodes[id]);
assert.deepEqual(p.crosses,[{id:"x",sireGenerations:[2],damGenerations:[2]}]);
assert.equal(p.exposure,.125);
assert.throws(()=>pedigreeCrosses("s","d",id=>({sireId:id})));
let exceptional=0,positive=0,negative=0;
for(let i=0;i<100000;i++){
 const c=breed(s,d,{seed:Math.imul(i,2654435761)>>>0});
 for(const v of Object.values(c.traits))assert.ok(v>=0&&v<=100);
 if(c.mutation==="exceptional"){exceptional++;assert.ok(c.traits.speed>=92&&c.traits.stamina>=38&&c.traits.power>=84);assert.ok([1200,1600,2000,2400,3000].includes(c.optimalDistance));}
 if(c.mutation==="positive")positive++;
 if(c.mutation==="negative")negative++;
}
assert.ok(exceptional>50&&exceptional<150);
assert.ok(positive>1000&&positive<1800);
assert.ok(negative>1000&&negative<2000);
console.log({exceptional,positive,negative});
