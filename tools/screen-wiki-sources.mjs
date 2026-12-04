// Node.js 18+. Article-level risk hints, never field-level approvals.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { wiki } from './discover-wiki-candidates.mjs';
export function classify(links){
 if(!Array.isArray(links))throw Error('Missing external links result');
 const hosts=new Set();let jbis=false,unparsed=0;
 for(const raw of links){
  const s=typeof raw==='string'?raw:raw?.['*'];
  if(typeof s!=='string'){unparsed++;continue;}
  try{
   const u=new URL(s.startsWith('//')?'https:'+s:s);
   const host=u.hostname.toLowerCase().replace(/\.$/,'');
   hosts.add(host);
   if(host==='jbis.or.jp'||host.endsWith('.jbis.or.jp')||host==='jbis.jp'||host.endsWith('.jbis.jp')||/jbis\.(?:or\.)?jp/i.test(decodeURIComponent(s)))jbis=true;
  }catch{unparsed++;}
 }
 return {status:jbis?'jbis_reference_detected':'manual_review_required',jbisLinkDetected:jbis,externalHosts:[...hosts].sort(),unparsedLinks:unparsed,approved:false};
}
export async function screen(data,{request=wiki,offset=0,limit=50}={}){
 if(data?.status!=='candidates_only_not_for_game_release'||!Array.isArray(data.candidates))throw Error('Candidate queue required');
 if(!Number.isInteger(offset)||offset<0||!Number.isInteger(limit)||limit<1||limit>100)throw Error('Invalid batch');
 const articles=data.candidates.flatMap(c=>c.articles.map(a=>({...a,key:c.key})));
 const results=[];
 for(const a of articles.slice(offset,offset+limit)){
  if(!['ja','en'].includes(a.language)||!Number.isSafeInteger(a.revision)||a.revision<1)throw Error('Invalid article reference');
  try{
   const d=await request(a.language,{action:'parse',oldid:String(a.revision),prop:'externallinks|revid'});
   if(d.parse?.revid!==a.revision)throw Error('Revision mismatch');
   results.push({...a,...classify(d.parse.externallinks)});
  }catch(e){
   results.push({...a,status:'fetch_failed',approved:false,error:String(e)});
   break; // stop on network or API failure, do not skip the failed article
  }
 }
 const nextOffset=offset+results.filter(r=>r.status!=='fetch_failed').length;
 return {schemaVersion:1,status:'article_screening_only_not_for_game_release',generatedAt:new Date().toISOString(),nextOffset,totalArticles:articles.length,results};
}
export async function selfTest(){
 assert.equal(classify(['https://www.jbis.or.jp/horse/1']).jbisLinkDetected,true);
 assert.equal(classify(['https://example.org/?url=https%3A%2F%2Fjbis.or.jp']).jbisLinkDetected,true);
 assert.equal(classify(['https://example.org']).status,'manual_review_required');
 assert.equal(classify([]).approved,false);
 assert.equal(classify(['https://www.jbis.jp/horse/1']).jbisLinkDetected,true);
 const data={status:'candidates_only_not_for_game_release',candidates:[{key:'Q1',articles:[{language:'ja',revision:123}]}]};
 const ok=await screen(data,{request:async()=>({parse:{revid:123,externallinks:[]}})});
 assert.equal(ok.nextOffset,1);
 const fail=await screen(data,{request:async()=>({parse:{revid:124,externallinks:[]}})});
 assert.equal(fail.nextOffset,0);assert.equal(fail.results[0].status,'fetch_failed');
 console.log('8 source screening assertions passed');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.includes('--self-test'))await selfTest();
 else{
  const offset=Number(process.argv[2]||0),limit=Number(process.argv[3]||50);
  const data=JSON.parse(readFileSync('wiki-discovery-review.json','utf8'));
  const result=await screen(data,{offset,limit});
  const path='wiki-source-screen-'+offset+'.json';
  writeFileSync(path,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  console.log('Screened: '+result.results.length+'; next offset: '+result.nextOffset+'; output: '+path);
  if(result.results.some(r=>r.status==='fetch_failed'))process.exitCode=1;
 }
}
