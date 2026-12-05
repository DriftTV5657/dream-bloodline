import {FIXTURES,ROUTE_LABELS,createRun,chooseRunRoute} from "./model.mjs";
export const REPLAY_VERSION="preview-career-v1";
const byId=new Map(FIXTURES.map(h=>[h.id,h]));
export function replayParams(run){
 if(!byId.has(run.sire.id)||!byId.has(run.dam.id))return null;
 return new URLSearchParams({v:REPLAY_VERSION,s:run.sire.id,d:run.dam.id,seed:String(run.seed),name:run.foal.name,route:run.route}).toString();
}
export function replayFromParams(value){
 if(typeof value!=="string"||value.length>1000)throw Error("共有情報が不正です");
 const p=new URLSearchParams(value),s=byId.get(p.get("s")),d=byId.get(p.get("d")),raw=p.get("seed")??"",route=p.get("route");
 if(p.get("v")!==REPLAY_VERSION||s?.sex!=="M"||d?.sex!=="F"||!/^\d{1,10}$/.test(raw)||Number(raw)>4294967295||!Object.hasOwn(ROUTE_LABELS,route))throw Error("対応していない共有情報です");
 let run=createRun(s,d,{seed:Number(raw),name:p.get("name")??"",lookup:id=>byId.get(id)});
 if(route!=="auto")run=chooseRunRoute(run,route);
 return run;
}
