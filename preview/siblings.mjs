// Display only. Use current registry parent IDs, never old beta data or name matching.
const cache=new WeakMap();
export function registrySiblingRows(registry){
 if(!registry)return [];
 if(!cache.has(registry))cache.set(registry,["M","F","G"].flatMap(sex=>registry.search(sex).map(({id})=>{
  const h=registry.facts(id);return {id:h.id,name:h.name,sex:h.sex,birthYear:h.birthYear,sireId:h.parents.sire,damId:h.parents.dam,provenance:h.provenance};
 })));
 return cache.get(registry);
}
export function findSiblings(rows,sireId,damId){
 const result={full:[],half:[],paternal:[],unknownSire:[],unknownDam:[]};
 if(!sireId||!damId)return result;
 for(const h of rows){
  if(h.damId===damId){if(h.sireId===sireId)result.full.push(h);else if(h.sireId)result.half.push(h);else result.unknownSire.push(h);}
  else if(h.sireId===sireId){if(h.damId)result.paternal.push(h);else result.unknownDam.push(h);}
 }
 for(const group of Object.values(result))group.sort((a,b)=>(b.birthYear??0)-(a.birthYear??0)||a.name.localeCompare(b.name,"ja")||a.id.localeCompare(b.id));
 return result;
}
