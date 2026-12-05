import {pedigreeLookup} from "./save.mjs";
import {raceLabel} from "./model.mjs";
export const LEADING_METRICS=Object.freeze({wins:"勝利数",g1:"G1・Jpn1勝利数",graded:"重賞勝利数",count:"産駒数",winRate:"産駒勝ち上がり率"});
const major=new Set(["G1","G2","G3","Jpn1","Jpn2","Jpn3","LOCAL"]);
export function leading(save,{role="sire",metric="wins",query=""}={}){
 if(!["sire","dam"].includes(role)||!Object.hasOwn(LEADING_METRICS,metric))throw Error("集計条件が不正です");
 const lookup=pedigreeLookup(save),map=new Map(),q=query.trim().toLowerCase();
 for(const h of save.collection.horses){
  const id=h[role+"Id"];if(!map.has(id))map.set(id,{id,name:lookup(id)?.name??id,count:0,starts:0,wins:0,g1:0,graded:0,winners:0,best:null});
  const r=map.get(id),c=h.career;
  r.count++;r.starts+=c.starts;r.wins+=c.wins;r.g1+=c.g1Wins;r.winners+=Number(c.wins>0);
  r.graded+=h.history.filter(x=>x.finish===1&&major.has(x.grade)).length;
  const b=r.best;
  if(!b||c.g1Wins>b.g1||c.g1Wins===b.g1&&(c.wins>b.wins||c.wins===b.wins&&h.id<b.id))r.best={id:h.id,name:h.name,g1:c.g1Wins,wins:c.wins};
 }
 const sorted=[...map.values()].map(r=>({...r,winRate:r.winners/r.count*100})).sort((a,b)=>b[metric]-a[metric]||b.g1-a.g1||b.wins-a.wins||a.id.localeCompare(b.id));
 return sorted.map((r,i)=>({...r,rank:i+1})).filter(r=>r.name.toLowerCase().includes(q));
}
export function bestWins(history){
 const rank={"G1":7,"Jpn1":6,"G2":5,"Jpn2":4,"G3":3,"Jpn3":2,"LOCAL":1};
 return history.filter(r=>r.finish===1&&major.has(r.grade)).slice().sort((a,b)=>rank[b.grade]-rank[a.grade]||a.week-b.week).slice(0,3).map(r=>r.grade+" "+raceLabel(r));
}
