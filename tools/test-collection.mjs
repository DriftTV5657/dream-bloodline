import assert from "node:assert/strict";
import {TRAITS} from "../engine/genetics.mjs";
import {emptyCollection,produce,recordRetirement,registerBreeding,exportCollection,importCollection,mergeCollections} from "../engine/collection.mjs";
const f=(id,sex)=>({id,sex,traits:Object.fromEntries(TRAITS.map(t=>[t,50])),growthType:"late"});
const founders=[f("s","M"),f("d","F")];
let state=emptyCollection(),sire="s",dam="d";
for(let i=1;i<=20;i++){
 const id="foal"+i;
 state=produce(state,sire,dam,{id,name:id,seed:i,founders});
 const h=state.horses.at(-1);
 assert.equal(h.generation,i);
 assert.throws(()=>registerBreeding(state,id));
 state=recordRetirement(state,id,{id,retired:true,starts:12,wins:0,g1Wins:0});
 state=registerBreeding(state,id);
 if(h.sex==="M"){sire=id;dam="d";}else{sire="s";dam=id;}
}
const raw=exportCollection(state);
assert.deepEqual(importCollection(raw),state);
assert.deepEqual(mergeCollections(state,importCollection(raw)),state);
assert.throws(()=>importCollection('{"schemaVersion":2,"horses":[]}'));
assert.throws(()=>produce(state,sire,dam,{id:"foal1",name:"duplicate",seed:1,founders}));
assert.throws(()=>mergeCollections(state,{...state,horses:state.horses.map(h=>({...h,name:"conflict"}))}));
assert.throws(()=>importCollection(JSON.stringify({...state,horses:state.horses.map((h,i)=>i===0?{...h,sireId:"foal20"}:h)})));
console.log("20 generations and collection checks passed");
