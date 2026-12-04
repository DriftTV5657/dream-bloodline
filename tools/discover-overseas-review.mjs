// Balanced supplemental discovery. Candidate sources only.
import {discover} from './discover-wiki-candidates.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const original=JSON.parse(readFileSync('wiki-discovery-review.json','utf8'));
if(original.status!=='candidates_only_not_for_game_release')throw Error('Invalid original queue');
const prior=new Set(original.candidates.map(c=>c.key));
const groups=[
 ['United States','Category:Racehorses bred in the United States',500],
 ['Great Britain','Category:Racehorses bred in the United Kingdom',350],
 ['Ireland','Category:Racehorses bred in Ireland',300],
 ['France','Category:Racehorses bred in France',300],
 ['Australia','Category:Racehorses bred in Australia',250],
 ['Canada','Category:Racehorses bred in Canada',150],
 ['Germany','Category:Racehorses bred in Germany',100],
 ['New Zealand','Category:Racehorses bred in New Zealand',100],
 ['Argentina','Category:Racehorses bred in Argentina',100],
 ['South Africa','Category:Racehorses bred in South Africa',100]
];
const all=new Map(),stats=[];
for(const [region,category,limit] of groups){
 const data=await discover({seeds:[['en',category]],limit,maxRequests:40});
 let newCount=0;
 for(const c of data.candidates){
  if(prior.has(c.key))continue;
  const prev=all.get(c.key);
  if(prev){for(const a of c.articles)if(!prev.articles.some(x=>x.language===a.language&&x.pageId===a.pageId))prev.articles.push(a);}
  else{all.set(c.key,c);newCount++;}
 }
 stats.push({region,category,requestedLimit:limit,found:data.candidates.length,newCount,truncated:data.truncated,requests:data.requests});
 console.log(JSON.stringify(stats.at(-1)));
}
const out={schemaVersion:1,status:'candidates_only_not_for_game_release',generatedAt:new Date().toISOString(),note:'Country of breeding categories, not training country. Candidate identity and sources unverified. No approval or production writes.',stats,candidates:[...all.values()]};
writeFileSync('wiki-overseas-review.json',JSON.stringify(out,null,2)+'\n',{flag:'wx'});
console.log('Additional distinct candidate keys: '+all.size);
