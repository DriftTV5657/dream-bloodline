import {readFile,writeFile,mkdir} from "node:fs/promises";
import {dirname} from "node:path";
import assert from "node:assert/strict";
// Read only Wikipedia/Wikidata APIs; no external source scraping or image guessing.
const colors={"Q900906":"鹿毛","Q1145422":"芦毛","Q1237438":"白毛","Q1406070":"栗毛","Q1344193":"青毛","Q28937193":"栃栗毛"};
const exact={"鹿毛":"鹿毛","黒鹿毛":"黒鹿毛","青鹿毛":"青鹿毛","青毛":"青毛","栗毛":"栗毛","栃栗毛":"栃栗毛","芦毛":"芦毛","白毛":"白毛","bay":"鹿毛","chestnut":"栗毛","grey":"芦毛","gray":"芦毛","white":"白毛","black":"青毛","dark bay":"濃色系（Dark Bay）","brown":"濃色系（Brown）","dark bay or brown":"濃色系（Dark Bay/Brown）","dark bay/brown":"濃色系（Dark Bay/Brown）","liver chestnut":"栃栗毛"};
const normalize=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/[\s・'’_.-]/g,"");
const clean=s=>String(s??"").replace(/<!--[^]*?-->/g,"").replace(/<ref\b[^>]*\/>|<ref\b[^>]*>[^]*?<\/ref>/gi,"").replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,"$2").replace(/\[\[([^\]]+)\]\]/g,"$1").trim().toLowerCase();
function extract(wikitext){
 const found=[...String(wikitext).matchAll(/^\s*\|\s*(?:毛色|colour|color|coat(?:[ _]colou?r)?)\s*=\s*([^\r\n]+)/gim)].map(x=>exact[clean(x[1])]).filter(Boolean);
 return new Set(found).size===1?found[0]:null;
}
const values=(e,p)=>{const a=(e?.claims?.[p]??[]).filter(s=>s.rank!=="deprecated"&&s.mainsnak?.snaktype==="value");const preferred=a.filter(s=>s.rank==="preferred");return preferred.length?preferred:a;};
const val=s=>s.mainsnak?.datavalue?.value;
const qid=h=>/^wikidata-Q\d+$/.test(h.id)?h.id.slice(9):/^Q\d+$/.test(h.source?.entity??"")?h.source.entity:null;
const birth=e=>values(e,"P569").map(s=>Number(String(val(s)?.time??"").match(/^\+(\d{4})-/)?.[1])).filter(Number.isFinite);
const blocked=s=>/jbis|japan bloodstock information system/i.test(JSON.stringify(s));
const chunk=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,(i+1)*n));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(host,params){
 const u=new URL("https://"+host+"/w/api.php");for(const [k,v] of Object.entries({...params,format:"json",formatversion:"2",maxlag:"5"}))u.searchParams.set(k,v);
 for(let n=0;n<4;n++){try{const res=await fetch(u,{headers:{"User-Agent":"DreamBloodlineCoatResearch/1.0 (https://github.com/DriftTV5657/dream-bloodline)"},signal:AbortSignal.timeout(30000)});if(!res.ok)throw Error("HTTP "+res.status);const j=await res.json();if(j.error)throw Error(j.error.code);await sleep(350);return j;}catch(e){if(n===3)throw e;await sleep(1500*2**n);}}
}
function identity(h,e){
 if(!e||e.missing!==undefined)return false;
 if(!Number.isInteger(h.birthYear)||!birth(e).includes(h.birthYear))return false;
 const names=[...Object.values(e.labels??{}).map(x=>x.value),...Object.values(e.aliases??{}).flat().map(x=>x.value),...Object.values(e.sitelinks??{}).map(x=>x.title)];
 return names.some(n=>normalize(n.replace(/\s*\([^)]*\)$/,""))===normalize(h.name)||normalize(n)===normalize(h.source?.english)&&!!h.source?.english);
}
function sourceFor(h,e){const a=values(e,"P462");const cs=[...new Set(a.map(s=>colors[val(s)?.id]).filter(Boolean))];if(cs.length!==1||a.some(s=>!colors[val(s)?.id]||blocked(s)))return null;return {coat:cs[0],source:"https://www.wikidata.org/w/index.php?oldid="+e.lastrevid,entity:e.id,method:"wikidata-P462",statements:a.map(s=>s.id),license:"CC0-1.0",referenceReview:"candidate"};}
if(process.argv.includes("--self-test")){
 assert.equal(extract("| 毛色 = [[芦毛]]"),"芦毛");assert.equal(extract("| colour = Chestnut<ref>citation</ref>"),"栗毛");assert.equal(extract("| colour = Gray\n| color = White"),null);assert.equal(extract("| colour = unknown"),null);assert.equal(qid({id:"wikidata-Q123"}),"Q123");assert.equal(identity({name:"馬",birthYear:2000},{labels:{ja:{value:"馬"}},claims:{P569:[{mainsnak:{snaktype:"value",datavalue:{value:{time:"+2000-01-01T00:00:00Z"}}}}]}}),true);console.log("6 self-tests passed");process.exit(0);
}
const [input,output="coat-bulk.json"]=process.argv.slice(2);if(!input)throw Error("Usage: node tools/collect-coats.mjs registry.json coat-bulk.json");
const raw=JSON.parse(await readFile(input,"utf8")),horses=raw.horses;if(!Array.isArray(horses)||new Set(horses.map(h=>h.id)).size!==horses.length)throw Error("Invalid registry");
const out={},errors=[],entities=new Map(),queue={ja:[],en:[]},manual=[];
for(const h of horses){const id=qid(h);if(id)entities.set(id,h);else manual.push(h);}
let batches=0;
for(const ids of chunk([...entities.keys()],40)){try{const j=await api("www.wikidata.org",{action:"wbgetentities",ids:ids.join("|"),props:"claims|labels|aliases|sitelinks",languages:"ja|en",sitefilter:"jawiki|enwiki"});for(const id of ids){const h=entities.get(id),e=j.entities?.[id];if(!e||e.missing!==undefined)continue;if(Number.isInteger(h.birthYear)&&birth(e).length&&!birth(e).includes(h.birthYear)){errors.push({id:h.id,error:"birth-conflict"});continue;}const c=sourceFor(h,e);if(c&&e.lastrevid)out[h.id]=c;for(const lang of ["ja","en"]){const title=e.sitelinks?.[lang+"wiki"]?.title;if(title)queue[lang].push({h,title,q:id});}}}catch(e){errors.push({ids,error:String(e)});}if(++batches%10===0)console.log("Wikidata batches",batches,"coat candidates",Object.keys(out).length);}
for(const h of manual){if(!Number.isInteger(h.birthYear))continue;queue.ja.push({h,title:h.name,q:null});const hint=h.source?.referenceHint??h.source?.fields?.name?.url;try{const u=new URL(hint);if(u.hostname==="en.wikipedia.org"&&u.pathname.startsWith("/wiki/"))queue.en.push({h,title:decodeURIComponent(u.pathname.slice(6)).replaceAll("_"," "),q:null});}catch{}}
// Match manually entered names to a Wikidata item through its article, only if the entity name and birth year agree.
for(const lang of ["ja","en"]){for(const batch of chunk(queue[lang].filter(x=>!x.q),25)){try{const j=await api("www.wikidata.org",{action:"wbgetentities",sites:lang+"wiki",titles:[...new Set(batch.map(x=>x.title))].join("|"),redirects:"yes",props:"claims|labels|aliases|sitelinks",languages:"ja|en",sitefilter:"jawiki|enwiki"});for(const x of batch){const matches=Object.values(j.entities??{}).filter(e=>identity(x.h,e));if(matches.length!==1)continue;const e=matches[0];x.q=e.id;const c=sourceFor(x.h,e);if(c&&e.lastrevid)out[x.h.id]=c;}}catch(e){errors.push({ids:batch.map(x=>x.h.id),error:String(e)});}}}
for(const lang of ["ja","en"]){for(const batch of chunk(queue[lang],20)){const pending=batch.filter(x=>!out[x.h.id]);if(!pending.length)continue;try{const j=await api(lang+".wikipedia.org",{action:"query",titles:[...new Set(pending.map(x=>x.title))].join("|"),redirects:"1",prop:"revisions|pageprops|extlinks",rvprop:"ids|content",rvslots:"main",ellimit:"max"});const pages=j.query?.pages??[],redirects=new Map([...(j.query?.normalized??[]),...(j.query?.redirects??[])].map(x=>[x.from,x.to]));for(const {h,title,q} of pending){let t=title;for(let i=0;i<5&&redirects.has(t);i++)t=redirects.get(t);const p=pages.find(p=>p.title===t);if(!p||p.missing||!p.revisions?.[0])continue;const rev=p.revisions[0],w=rev.slots?.main?.content??"",pageQ=p.pageprops?.wikibase_item;if(q&&pageQ!==q)continue;if(!q){if(lang!=="ja"||normalize(p.title.replace(/\s*\([^)]*\)$/,""))!==normalize(h.name))continue;const year=String(h.birthYear);if(!new RegExp("(?:生年月日|生年|誕生日|foaled|birth_date)\\s*=\\s*[^\\r\\n]*"+year,"i").test(w))continue;}
const coat=extract(w);if(!coat||!rev.revid)continue;
// Conservative: pages referencing JBIS are review exclusions, never automatically imported.
if(/jbis\.(?:or\.)?jp|JBISサーチ|JBIS-Search/i.test(w)||blocked(p.extlinks??[])){errors.push({id:h.id,error:"JBIS-linked article skipped"});continue;}
out[h.id]={coat,source:"https://"+lang+".wikipedia.org/w/index.php?oldid="+rev.revid,entity:pageQ??null,method:"wikipedia-infobox",license:"CC-BY-SA-4.0",referenceReview:"candidate"};}}catch(e){errors.push({ids:pending.map(x=>x.h.id),error:String(e)});}}}
const result={schemaVersion:1,generatedAt:new Date().toISOString(),registryCount:horses.length,matched:Object.keys(out).length,records:out,errors,unmatched:horses.filter(h=>!out[h.id]&&!h.coat).map(h=>h.id)};
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(result,null,2)+"\n");
if(process.env.COAT_MODULE_PATH){await mkdir(dirname(process.env.COAT_MODULE_PATH),{recursive:true});await writeFile(process.env.COAT_MODULE_PATH,"// Automatically collected candidate facts; source review remains separate.\nexport const BULK_COATS="+JSON.stringify(out,null,2)+";\n");}console.log(JSON.stringify({registry:horses.length,matched:result.matched,unmatched:result.unmatched.length,errors:errors.length}));
