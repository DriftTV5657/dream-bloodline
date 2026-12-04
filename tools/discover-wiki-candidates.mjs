// Node.js 18+. Candidate discovery only; never writes horses.json or approves facts.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const roots = [
 ['ja','Category:日本調教の競走馬'],
 ['ja','Category:日本生産の競走馬'],
 ['en','Category:Racehorses bred in Japan'],
 ['en','Category:Racehorses bred in the United States'],
 ['en','Category:Racehorses bred in Great Britain'],
 ['en','Category:Racehorses bred in Ireland'],
 ['en','Category:Racehorses bred in France'],
 ['en','Category:Racehorses bred in Australia']
];
const sleep = ms => new Promise(r=>setTimeout(r,ms));
export async function wiki(lang,params){
 if(!['ja','en'].includes(lang))throw Error('Unsupported language');
 const url = new URL('https://'+lang+'.wikipedia.org/w/api.php');
 url.search = new URLSearchParams({action:'query',format:'json',formatversion:'2',maxlag:'5',...params});
 for(let attempt=0;attempt<4;attempt++){
  await sleep(1100);
  const r = await fetch(url,{headers:{'User-Agent':'DreamBloodlineCandidateDiscovery/1.0 (https://github.com/DriftTV5657/dream-bloodline)'},signal:AbortSignal.timeout(30000),redirect:'error'});
  if([429,503].includes(r.status)){
   const retry=Number(r.headers.get('retry-after')||0);
   if(retry>120)throw Error('Retry-After exceeds 120s; rerun later');
   await sleep(Math.max(5000*2**attempt,retry*1000||0));continue;
  }
  if(!r.ok)throw Error('HTTP '+r.status);
  const data=await r.json();
  if(data.error?.code==='maxlag'){await sleep(5000*2**attempt);continue;}
  if(data.error)throw Error(JSON.stringify(data.error));
  return data;
 }
 throw Error('Wikimedia busy; rerun later');
}
const fields=['name','sex','birthYear','coat','sire','dam'];
export async function discover({request=wiki,limit=3000,seeds=roots,maxRequests=250}={}){
 if(!Number.isInteger(limit)||limit<1||limit>10000)throw Error('limit must be 1..10000');
 const queue=seeds.map(([lang,category])=>({lang,category,depth:0}));
 const visited=new Set(),byId=new Map();let requests=0, truncated=false;
 while(queue.length&&byId.size<limit&&requests<maxRequests){
  const {lang,category,depth}=queue.shift(), ck=lang+':'+category;
  if(visited.has(ck))continue;visited.add(ck);
  let cursor={};
  do{
   if(requests>=maxRequests||byId.size>=limit){truncated=true;break;}
   const data=await request(lang,{generator:'categorymembers',gcmtitle:category,gcmtype:'page|subcat',gcmlimit:'100',prop:'pageprops|revisions|info',ppprop:'wikibase_item',rvprop:'ids',inprop:'url',...cursor});requests++;
   for(const p of data.query?.pages||[]){
    if(p.ns===14&&depth<2&&/競走馬|Racehorses bred in/i.test(p.title)){
     queue.push({lang,category:p.title,depth:depth+1});continue;
    }
    if(p.ns!==0||p.missing||p.redirect||!p.revisions?.[0]?.revid)continue;
    const qid=/^Q[1-9]\d*$/.test(p.pageprops?.wikibase_item||'')?p.pageprops.wikibase_item:null;
    const key=qid||lang+':'+p.pageid;
    const source={language:lang,title:p.title,pageId:p.pageid,revision:p.revisions[0].revid,url:'https://'+lang+'.wikipedia.org/w/index.php?oldid='+p.revisions[0].revid,category};
    let row=byId.get(key);
    if(!row){
     if(byId.size>=limit){truncated=true;continue;}
     row={key,wikidataId:qid,status:'pending_identity_and_provenance_review',articles:[],fields:Object.fromEntries(fields.map(f=>[f,{value:null,status:'unreviewed'}]))};
     byId.set(key,row);
    }
    if(!row.articles.some(a=>a.language===lang&&a.pageId===p.pageid))row.articles.push(source);
   }
   cursor=data.continue||null;
  }while(cursor);
 }
 return {schemaVersion:1,status:'candidates_only_not_for_game_release',generatedAt:new Date().toISOString(),requests,truncated:truncated||queue.length>0,candidates:[...byId.values()]};
}
export async function selfTest(){
 const p=(id,q,ns=0,title='Horse')=>({pageid:id,ns,title,pageprops:{wikibase_item:q},revisions:[{revid:id+100}]});
 const replies=[
 {query:{pages:[p(1,'Q1'),p(2,'Q2'),p(3,null,14,'Category:Racehorses bred in Test')]},continue:{gcmcontinue:'x',continue:'-||'}},
 {query:{pages:[p(4,'Q3'),{...p(5,'Q5'),redirect:true}]}},
 {query:{pages:[p(8,'Q1'),p(9,null)]}},
 {query:{pages:[p(6,'Q4')]} }
 ];
 let calls=0;
 const out=await discover({seeds:[['ja','Category:A'],['en','Category:B']],request:async(l,params)=>{if(calls===1)assert.equal(params.gcmcontinue,'x');return replies[calls++];}});
 assert.equal(out.candidates.length,5);
 assert.equal(out.candidates[0].articles.length,2);
 assert.equal(out.candidates[0].fields.sire.value,null);
 assert.equal(out.candidates[0].status,'pending_identity_and_provenance_review');
 assert.equal(out.candidates.some(c=>c.key==='Q5'),false);
 const limited=await discover({limit:1,seeds:[['ja','Category:A']],request:async()=>replies[0]});
 assert.equal(limited.candidates.length,1);assert.equal(limited.truncated,true);
 console.log('7 candidate discovery assertions passed');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.includes('--self-test'))await selfTest();
 else{
  const limit=Number(process.argv[2]||3000);
  const result=await discover({limit});
  // Fixed destination outside the production data directory; exclusive create prevents overwrite.
  const path='wiki-discovery-review.json';
  writeFileSync(path,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  console.log('Unreviewed candidates: '+result.candidates.length+'; requests: '+result.requests+'; truncated: '+result.truncated+'; output: '+path);
 }
}
