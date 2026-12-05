import {raceLabel} from "./model.mjs";
import {saveFounders} from "./save.mjs";
import {bestWins} from "./leading.mjs";
const top=r=>["G1","Jpn1"].includes(r.grade)&&r.finish===1;
const key=r=>typeof r.eventId==="string"&&r.eventId.trim()?r.eventId:null;
const topEvents=h=>new Map((h?.history??[]).filter(r=>top(r)&&key(r)).map(r=>[key(r),raceLabel(r)]));
export function legacyIndex(save){
 const horses=save.collection.horses,byId=new Map([...saveFounders(save),...horses].map(h=>[h.id,h])),children=new Map(),records=new Map(horses.map(h=>[h.id,topEvents(h)]));
 for(const h of horses)for(const id of [h.sireId,h.damId]){if(!children.has(id))children.set(id,[]);children.get(id).push(h);}
 const parentsOf=h=>[byId.get(h.sireId),byId.get(h.damId)].filter(Boolean);
 const savedParents=h=>parentsOf(h).filter(p=>records.has(p.id));
 const ancestorIds=id=>{const seen=new Set(),stack=[...parentsOf(byId.get(id)??{})];while(stack.length){const h=stack.pop();if(seen.has(h.id))continue;seen.add(h.id);stack.push(...parentsOf(h));}return seen;};
 const pairs=[];
 for(const child of horses)for(const parent of savedParents(child)){
  const common=[...records.get(child.id)].filter(([id])=>records.get(parent.id).has(id)).map(([id,name])=>({id,name}));
  const inherited=[...records.get(child.id)].filter(([id])=>!records.get(parent.id).has(id)&&parent.history.some(r=>key(r)===id&&["G1","Jpn1"].includes(r.grade)&&r.finish>1)).map(([id,name])=>({id,name}));
  if(common.length||inherited.length)pairs.push({parentId:parent.id,parentName:parent.name,childId:child.id,childName:child.name,common,inherited});
 }
 const album=id=>{
  const h=byId.get(id);if(!h||!records.has(id))return null;
  const descendants=new Set(),queue=[id];while(queue.length){for(const c of children.get(queue.pop())??[])if(!descendants.has(c.id)){descendants.add(c.id);queue.push(c.id);}}
  return {horse:h,parents:parentsOf(h).map(p=>({id:p.id,name:p.name,saved:records.has(p.id)})),children:(children.get(id)??[]).map(c=>({id:c.id,name:c.name,generation:c.generation,g1:c.career.g1Wins})),descendants:descendants.size,highlights:bestWins(h.history),firstStart:h.history[0]??null,lastStart:h.history.at(-1)??null,firstWin:h.history.find(r=>r.finish===1)??null,firstG1:h.history.find(top)??null,connections:pairs.filter(p=>p.parentId===id||p.childId===id)};
 };
 const generations=[...new Set(horses.map(h=>h.generation))].sort((a,b)=>a-b).map(g=>{const hs=horses.filter(h=>h.generation===g);return {generation:g,count:hs.length,wins:hs.reduce((n,h)=>n+h.career.wins,0),g1:hs.reduce((n,h)=>n+h.career.g1Wins,0)};});
 // A named top-grade race won by a horse and an ancestor at least two links away.
 const longLegacy=[];
 for(const h of horses){const own=records.get(h.id);if(!own.size)continue;const direct=new Set(parentsOf(h).map(p=>p.id));for(const id of ancestorIds(h.id)){if(direct.has(id)||!records.has(id))continue;const shared=[...own].filter(([event])=>records.get(id).has(event)).map(([id,name])=>({id,name}));if(shared.length)longLegacy.push({ancestorId:id,ancestorName:byId.get(id).name,childId:h.id,childName:h.name,shared});}}
 return {album,pairs,generations,longLegacy};
}
