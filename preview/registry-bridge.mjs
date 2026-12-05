import {TRAITS,distanceFromTraits,mixSeed,pedigreeCrosses} from "../engine/genetics.mjs";
export const PROFILE_VERSION="registry-fictional-v1";
const VALID_STATUS=new Set(["development_only_not_for_publication","review_only_not_for_publication"]);
const VALID_PROVENANCE=new Set(["source_reviewed","manual_unverified","wikidata_cc0","wiki_review_candidate"]);
const idOK=id=>typeof id==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(id)&&!["__proto__","constructor","prototype"].includes(id);
const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return mixSeed(n>>>0);};
export function fictionalProfile(id){
 const roll=(field,a,b)=>a+hash(PROFILE_VERSION+"|"+id+"|"+field)%(b-a+1);
 const traits=Object.fromEntries(TRAITS.map(t=>[t,roll(t,t==="turf"||t==="dirt"?35:45,t==="turf"||t==="dirt"?95:85)]));
 return {traits,growthType:["early","earlyNormal","lateNormal","late"][roll("growth",0,3)],optimalDistance:distanceFromTraits(traits),profileVersion:PROFILE_VERSION,profileOrigin:"fictional_game_balance"};
}
function safeSource(url){
 if(typeof url!=="string"||url.length>2048)return null;
 try{const u=new URL(url);if(u.protocol!=="https:"||u.username||u.password||u.port||!["en.wikipedia.org","ja.wikipedia.org","www.wikidata.org"].includes(u.hostname))return null;return u.href;}catch{return null;}
}
export function sourceDetails(h){
 if(!h)return [];
 const out=[],seen=new Set();
 const add=(field,value,kind)=>{const url=safeSource(value);const key=field+"|"+url;if(url&&!seen.has(key)){seen.add(key);out.push({field,url,kind});}};
 const s=h.source??{};
 for(const [field,e] of Object.entries(s.fields??{}))add(field,e?.url,"項目別レビュー記録");
 add("個体",s.url,"Wikidata候補");add("版",s.revisionUrl,"Wikidata版");
 add("参考",s.referenceHint,"未確認の参考先");
 add("レビュー",s.review?.url,"レビュー候補");add("同一性",s.identityReview?.url,"同一性レビュー");add("同一性",s.identityUrl,"Wikidata候補");
 add("訂正",s.correctedLink?.source?.url,"血統訂正レビュー");
 for(const url of Array.isArray(s.urls)?s.urls:[])add("参考",url,"祖先レビュー");
 for(const [field,e] of Object.entries(h.ancestorReviewLinks??{}))add(field,e?.url,"祖先リンクレビュー");
 return out;
}
export function openReviewRegistry(raw){
 if(!raw||raw.schemaVersion!==1||!VALID_STATUS.has(raw.status)||raw.publicationApproved!==false||!Array.isArray(raw.horses)||!raw.horses.length||raw.horses.length>10000)throw Error("開発・レビュー専用レジストリを指定してください");
 const rows=structuredClone(raw.horses),byId=new Map();
 for(const h of rows){
  if(!h||!idOK(h.id)||byId.has(h.id)||typeof h.name!=="string"||!h.name.trim()||h.name.length>160||!["M","F","G"].includes(h.sex)||!VALID_PROVENANCE.has(h.provenance)||h.publicationApproved!==false||!h.parents||!["sire","dam"].every(k=>h.parents[k]===null||idOK(h.parents[k])))throw Error("不正な個体レコード");
  if(h.birthYear!==null&&(!Number.isInteger(h.birthYear)||h.birthYear<1500||h.birthYear>2100))throw Error("生年が不正: "+h.id);
  byId.set(h.id,h);
 }
 for(const h of rows)for(const [side,sex] of [["sire","M"],["dam","F"]]){
  const id=h.parents[side];if(id===null)continue;const p=byId.get(id);
  if(!p||p.id===h.id||p.sex!==sex||h.birthYear!==null&&p.birthYear!==null&&p.birthYear>=h.birthYear)throw Error("不正な父母リンク: "+h.id+" "+side);
 }
 // Iterative DFS detects cycles without depending on JS recursion depth.
 const color=new Map();
 for(const h of rows){
  if(color.get(h.id)===2)continue;
  const stack=[[h.id,false]];
  while(stack.length){
   const [id,exit]=stack.pop();if(exit){color.set(id,2);continue;}
   if(color.get(id)===2)continue;if(color.get(id)===1)throw Error("血統の循環: "+id);
   color.set(id,1);stack.push([id,true]);const p=byId.get(id).parents;
   for(const child of [p.sire,p.dam])if(child!==null)stack.push([child,false]);
  }
 }
 const founders=new Map(rows.map(h=>[h.id,{id:h.id,name:h.name,sex:h.sex,sireId:h.parents.sire,damId:h.parents.dam,...fictionalProfile(h.id)}]));
 const lookup=id=>{const h=founders.get(id);return h?structuredClone(h):null;};
 const facts=id=>{const h=byId.get(id);return h?structuredClone(h):null;};
 const normalize=x=>String(x??"").normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・'’.-]/g,"");
 const index=rows.map(h=>({row:{id:h.id,name:h.name,birthYear:h.birthYear,provenance:h.provenance,sex:h.sex},keys:[h.name,h.source?.english,h.source?.labels?.ja,h.source?.labels?.en,h.labels?.ja,h.labels?.en].filter(x=>typeof x==="string").map(normalize)}));
 const matches=(sex,query="",filter="all")=>{const q=normalize(query);return index.filter(x=>x.row.sex===sex&&(filter==="all"||x.row.provenance===filter)&&x.keys.some(k=>k.includes(q)));};
 const search=(sex,query="")=>matches(sex,query).map(x=>({...x.row}));
 const searchPage=(sex,{query="",filter="all",page=0,limit=50}={})=>{
  if(!Number.isInteger(page)||page<0||!Number.isInteger(limit)||limit<1||limit>100)throw Error("検索ページが不正です");
  const all=matches(sex,query,filter),last=Math.max(0,Math.ceil(all.length/limit)-1),current=Math.min(page,last);
  return {rows:all.slice(current*limit,(current+1)*limit).map(x=>({...x.row})),total:all.length,page:current,pages:last+1,limit};
 };
 const pedigree=(sireId,damId)=>{
  if(byId.get(sireId)?.sex!=="M"||byId.get(damId)?.sex!=="F")throw Error("父馬・母馬を選択してください");
  const levels=Array.from({length:5},()=>[]);let ids=[sireId,damId];
  for(let g=1;g<=5;g++){levels[g-1]=ids.map((id,i)=>{const h=byId.get(id);return {id:h?.id??null,name:h?.name??"不明",generation:g,position:i,side:i<ids.length/2?"sire":"dam",provenance:h?.provenance??null};});ids=ids.flatMap(id=>{const p=byId.get(id)?.parents;return [p?.sire??null,p?.dam??null];});}
  const a=new Set(levels.flat().filter(x=>x.id&&x.side==="sire").map(x=>x.id)),b=new Set(levels.flat().filter(x=>x.id&&x.side==="dam").map(x=>x.id));
  const common=[...a].filter(id=>b.has(id)),known=levels.flat().filter(x=>x.id).length;
  return {levels,known,possible:62,complete:known===62,common};
 };
 const pairing=(sireId,damId)=>{const sire=lookup(sireId),dam=lookup(damId);if(sire?.sex!=="M"||dam?.sex!=="F")throw Error("父馬・母馬を選択してください");const p=pedigreeCrosses(sireId,damId,lookup);return {sire,dam,crosses:p.crosses.map(c=>({...c,name:byId.get(c.id)?.name??c.id})),incomplete:p.incomplete,riskPercent:null};};
 return Object.freeze({count:rows.length,counts:Object.freeze(Object.fromEntries(["M","F","G"].map(s=>[s,rows.filter(h=>h.sex===s).length]))),status:raw.status,publicationApproved:false,profileVersion:PROFILE_VERSION,lookup,facts,search,searchPage,pedigree,pairing});
}
