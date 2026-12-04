// Review-only structured data extraction; never changes approved records.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const props={instance:'P31',sex:'P21',birthYear:'P569',sire:'P22',dam:'P25'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function review(entity){
 const fields={};
 for(const [field,p] of Object.entries(props)){
  const statements=(entity.claims?.[p]||[]).filter(s=>s.rank!=='deprecated');
  fields[field]=statements.map(s=>{
   const refs=(s.references||[]).map(r=>({hash:r.hash,snaks:r.snaks}));
   const jbis=/jbis(?:\.|%2e)(?:or(?:\.|%2e))?jp/i.test(JSON.stringify(refs));
   return {statementId:s.id,rank:s.rank,value:s.mainsnak?.datavalue?.value??null,qualifiers:s.qualifiers||{},references:refs,status:jbis?'jbis_reference_detected':refs.length?'manual_source_review_required':'missing_reference',approved:false};
  });
 }
 return {id:entity.id,revision:entity.lastrevid,revisionUrl:'https://www.wikidata.org/w/index.php?oldid='+entity.lastrevid,labels:{ja:entity.labels?.ja?.value??null,en:entity.labels?.en?.value??null},fields,approved:false};
}
async function get(ids){
 const url=new URL('https://www.wikidata.org/w/api.php');
 url.search=new URLSearchParams({action:'wbgetentities',ids:ids.join('|'),props:'info|labels|claims',languages:'ja|en',format:'json',maxlag:'5'});
 for(let i=0;i<4;i++){
  await sleep(1200);
  const r=await fetch(url,{headers:{'User-Agent':'DreamBloodlineReview/1.0 (https://github.com/DriftTV5657/dream-bloodline)'},signal:AbortSignal.timeout(60000),redirect:'error'});
  if([429,503].includes(r.status)){const retry=Number(r.headers.get('retry-after')||0);if(retry>120)throw Error('Retry later');await sleep(Math.max(5000*2**i,retry*1000||0));continue;}
  if(!r.ok)throw Error('HTTP '+r.status);
  const d=await r.json();if(d.error?.code==='maxlag'){await sleep(5000*2**i);continue;}if(d.error)throw Error(JSON.stringify(d.error));return d.entities||{};
 }
 throw Error('Retry limit reached');
}
if(process.argv.includes('--self-test')){
 const row=review({id:'Q1',lastrevid:123,claims:{P22:[{rank:'normal',mainsnak:{datavalue:{value:{id:'Q2'}}},references:[{snaks:{P854:[{datavalue:{value:'https://www.jbis.or.jp/'}}]}}]}],P25:[{rank:'normal'}],P21:[{rank:'deprecated'}]}});
 assert.equal(row.fields.sire[0].status,'jbis_reference_detected');
 assert.equal(row.fields.dam[0].status,'missing_reference');
 assert.equal(row.fields.sex.length,0);
 assert.equal(row.approved,false);
 console.log('4 structured review tests passed');
}else{
 const data=JSON.parse(readFileSync('wiki-discovery-review.json','utf8'));
 if(data.status!=='candidates_only_not_for_game_release')throw Error('Invalid input');
 const ids=[...new Set(data.candidates.map(c=>c.wikidataId).filter(id=>/^Q[1-9]\d*$/.test(id)))];
 const rows=[],missing=[];
 for(let i=0;i<ids.length;i+=25){
  const batch=ids.slice(i,i+25),entities=await get(batch);
  for(const id of batch){const e=entities[id];if(!e||e.missing!==undefined||!Number.isSafeInteger(e.lastrevid)){missing.push(id);continue;}rows.push(review(e));}
 }
 const counts={};for(const r of rows)for(const [f,ss] of Object.entries(r.fields)){counts[f]??={};for(const s of ss)counts[f][s.status]=(counts[f][s.status]||0)+1;}
 const result={schemaVersion:1,status:'structured_candidates_only_not_for_game_release',license:'CC0-1.0',generatedAt:new Date().toISOString(),requested:ids.length,received:rows.length,missing,counts,rows};
 writeFileSync('wikidata-review.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify({requested:ids.length,received:rows.length,missing:missing.length,counts}));
}
