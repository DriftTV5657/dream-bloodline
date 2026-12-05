// Independent, versioned breeding collection; no legacy save mutation.
import {breed,TRAITS} from "./genetics.mjs";
import {breedingProfile} from "./retirement.mjs";
const copy=x=>JSON.parse(JSON.stringify(x));
const validId=x=>typeof x==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(x)&&!["__proto__","constructor","prototype"].includes(x);
const validName=x=>typeof x==="string"&&x.trim().length>0&&x.trim().length<=40;
const validTraits=h=>TRAITS.every(t=>Number.isFinite(h.traits?.[t])&&h.traits[t]>=0&&h.traits[t]<=100);
const validGrowth=h=>["early","earlyNormal","lateNormal","late"].includes(h.growthType);
export function emptyCollection(){return {schemaVersion:1,horses:[]};}
export function validateCollection(state){
 if(state?.schemaVersion!==1||!Array.isArray(state.horses))throw Error("invalid collection");
 const byId=new Map();
 for(const h of state.horses){
  if(!validId(h.id)||byId.has(h.id)||!validName(h.name)||!["M","F"].includes(h.sex)||!validTraits(h)||!validGrowth(h)||!["active","retired","breeding"].includes(h.status))throw Error("invalid horse");
  if(!Number.isInteger(h.generation)||h.generation<1||!validId(h.sireId)||!validId(h.damId)||h.sireId===h.damId)throw Error("invalid ancestry");
  byId.set(h.id,h);
 }
 for(const h of state.horses){
  for(const [id,sex] of [[h.sireId,"M"],[h.damId,"F"]]){
   const p=byId.get(id);if(p&&(p.sex!==sex||p.generation>=h.generation))throw Error("invalid parent link");
  }
 }
 return state;
}
export function produce(state,sireId,damId,{seed,id,name,founders=[]}={}){
 validateCollection(state);
 if(!validId(id)||!validName(name)||state.horses.some(h=>h.id===id))throw Error("invalid new horse identity");
 const map=new Map();
 for(const h of founders){
  if(!validId(h.id)||map.has(h.id)||!validTraits(h)||!validGrowth(h))throw Error("invalid founder");
  map.set(h.id,{...h,generation:0,status:"breeding"});
 }
 for(const h of state.horses){if(map.has(h.id))throw Error("founder collision");map.set(h.id,h);}
 if(map.has(id))throw Error("duplicate id");
 const s=map.get(sireId),d=map.get(damId);
 if(!s||!d||s.status!=="breeding"||d.status!=="breeding")throw Error("parents unavailable");
 const result=breed(s,d,{seed,lookup:key=>map.get(key)});
 const foal={...result,id,name:name.trim(),generation:Math.max(s.generation,d.generation)+1,status:"active"};
 return validateCollection({schemaVersion:1,horses:[...copy(state.horses),foal]});
}
export function recordRetirement(state,id,career){
 validateCollection(state);
 const h=state.horses.find(x=>x.id===id);
 if(!h||h.status!=="active"||career?.id!==id||career.retired!==true)throw Error("retirement unavailable");
 const stats={starts:career.starts,wins:career.wins,g1Wins:career.g1Wins};
 if(!Object.values(stats).every(n=>Number.isInteger(n)&&n>=0)||stats.wins>stats.starts||stats.g1Wins>stats.wins)throw Error("invalid career totals");
 return {...state,horses:state.horses.map(x=>x.id===id?{...copy(x),status:"retired",career:stats,retirementReason:typeof career.retirementReason==="string"?career.retirementReason:null,retirementAge:Number.isInteger(career.retirementAge)?career.retirementAge:null,breeding:breedingProfile({...career,sex:h.sex})}:copy(x))};
}
export function registerBreeding(state,id){
 validateCollection(state);
 const h=state.horses.find(x=>x.id===id);
 if(!h||h.status!=="retired"||h.breeding?.eligible===false)throw Error("breeding registration unavailable");
 return {...state,horses:state.horses.map(x=>x.id===id?{...copy(x),status:"breeding"}:copy(x))};
}
export function exportCollection(state){return JSON.stringify(validateCollection(state));}
export function importCollection(raw){return copy(validateCollection(JSON.parse(raw)));}
export function mergeCollections(current,incoming){
 validateCollection(current);validateCollection(incoming);
 const map=new Map(current.horses.map(h=>[h.id,h]));
 for(const h of incoming.horses){const old=map.get(h.id);if(old&&JSON.stringify(old)!==JSON.stringify(h))throw Error("conflicting horse record");if(!old)map.set(h.id,h);}
 return copy(validateCollection({schemaVersion:1,horses:[...map.values()]}));
}
