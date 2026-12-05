import {readFile,writeFile,mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const COLOR={"鹿毛":"鹿毛","黒鹿毛":"黒鹿毛","青鹿毛":"青鹿毛","青毛":"青毛","栗毛":"栗毛","栃栗毛":"栃栗毛","芦毛":"芦毛","白毛":"白毛","bay":"鹿毛","light bay":"鹿毛","chestnut":"栗毛","sorrel":"栗毛","grey":"芦毛","gray":"芦毛","white":"白毛","black":"青毛","dark bay":"濃色系（Dark Bay）","brown":"濃色系（Brown）","dark bay or brown":"濃色系（Dark Bay/Brown）","dark bay/brown":"濃色系（Dark Bay/Brown）","dark bay / brown":"濃色系（Dark Bay/Brown）","black/brown":"濃色系（Black/Brown）","liver chestnut":"栃栗毛","bai":"鹿毛","bai clair":"鹿毛","bai brun":"濃色系（Dark Bay）","bai-brun":"濃色系（Dark Bay）","alezan":"栗毛","gris":"芦毛","noir":"青毛","blanc":"白毛","brauner":"鹿毛","braun":"鹿毛","dunkelbrauner":"濃色系（Dark Bay）","dunkelbraun":"濃色系（Dark Bay）","fuchs":"栗毛","schimmel":"芦毛","rappe":"青毛","baio":"鹿毛","sauro":"栗毛","grigio":"芦毛","morello":"青毛","castaño":"鹿毛","alazán":"栗毛","tordo":"芦毛","negro":"青毛","branco":"白毛","castanho":"鹿毛","alazão":"栗毛","棗色":"鹿毛","栗色":"栗毛","黑鹿毛":"黒鹿毛","栗毛色":"栗毛","灰毛":"芦毛","灰色":"芦毛","黑色":"青毛"};
const keys="毛色|colour|color|coat(?:[ _]colou?r)?|robe|farbe|fellfarbe|mantello|pelaje|capa|pelagem|毛色分類";
const langs=["ja","en","fr","de","it","es","pt","zh"];
const prohibited=s=>/jbis|japan bloodstock information system|日本軽種馬協会/i.test(s??"");
const norm=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/\s*\([^)]*\)$/,"").replace(/[^\p{L}\p{N}]/gu,"");
const clean=s=>String(s??"").replace(/<!--[^]*?-->/g,"").replace(/<ref\b[^>]*\/>|<ref\b[^>]*>[^]*?<\/ref>/gi,"").replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,"$2").replace(/\[\[([^\]]+)\]\]/g,"$1").replace(/''+/g,"").trim().toLowerCase();
const color=s=>COLOR[clean(s)]??null;
const chunk=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,(i+1)*n));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const apiErrors=[];
async function api(lang,params){
 const host=lang==="wd"?"www.wikidata.org":lang+".wikipedia.org";
 const url=new URL("https://"+host+"/w/api.php");
 for(const [k,v] of Object.entries({...params,format:"json",formatversion:2,maxlag:5}))url.searchParams.set(k,v);
 for(let i=0;i<5;i++){try{
 const res=await fetch(url,{headers:{"User-Agent":"DreamBloodlineCoatResearch/2.0 (https://github.com/DriftTV5657/dream-bloodline)"},signal:AbortSignal.timeout(25000)});
 if(!res.ok)throw Error("HTTP "+res.status);const j=await res.json();if(j.error)throw Error(j.error.code);await delay(250);return j;
 }catch(e){if(i===4)throw e;await delay(1000*2**i);}}
}
function getNames(h){
 const hints=[h.name,h.source?.labels?.en,h.source?.labels?.ja,h.source?.english,h.labels?.en,h.labels?.ja];
 if(/^manual-.*-\d{4}$/.test(h.id)||/^wiki-en-.*-\d{4}$/.test(h.id))hints.push(h.id.replace(/^(manual-|wiki-en-)/,"").replace(/-\d{4}$/,"").replaceAll("-"," "));
 return [...new Set(hints.filter(Boolean).map(norm))];
}
const val=s=>s.mainsnak?.datavalue?.value;
function claims(e,p){const a=(e?.claims?.[p]??[]).filter(s=>s.rank!=="deprecated"&&s.mainsnak?.snaktype==="value");const b=a.filter(s=>s.rank==="preferred");return b.length?b:a;}
function yearOf(e){return claims(e,"P569").map(s=>Number(String(val(s)?.time??"").match(/^\+(\d{4})-/)?.[1])).filter(Number.isFinite);}
function identify(h,e){if(!e||e.missing!==undefined||!Number.isInteger(h.birthYear)||!yearOf(e).includes(h.birthYear))return false;const names=[...Object.values(e.labels??{}).map(x=>x.value),...Object.values(e.aliases??{}).flat().map(x=>x.value),...Object.values(e.sitelinks??{}).map(x=>x.title)];return names.some(n=>getNames(h).includes(norm(n)));}
function findFields(w){return [...w.matchAll(new RegExp("(?:^|\\n)\\s*\\|\\s*(?:"+keys+")\\s*=\\s*([^\\r\\n]+)","gim"))].map(m=>m[1]);}
function independentRef(line,w){
 const refs=[...line.matchAll(/<ref\b([^>]*?)(?:\/>|>([^]*?)<\/ref>)/gi)];
 for(const r of refs){let body=r[2]??"";if(!body){const name=r[1].match(/\bname\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s/>]+))/i);const n=name?.[1]??name?.[2]??name?.[3];if(n){for(const m of w.matchAll(/<ref\b([^>]*?)>([^]*?)<\/ref>/gi)){const q=m[1].match(/\bname\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s/>]+))/i);if((q?.[1]??q?.[2]??q?.[3])===n){body=m[2];break;}}}}
 if(!body||prohibited(body))continue;
 const u=body.match(/https?:\/\/[^\s|<>{}\]"]+/i)?.[0];
 // Only directly cited, identifiable independent publishers; never scrape those sites.
 if(u&&/^https?:\/\/(?:[a-z0-9-]+\.)*(?:jra\.go\.jp|racingmuseum\.org|bloodhorse\.com|equibase\.com|equineline\.com|racingpost\.com|juddmonte\.com|coolmore\.com|darley\.com|france-galop\.com|racing\.com|racingaustralia\.horse|hkjc\.com|shadwellstud\.com|godolphin\.com)(?:\/|$)/i.test(u))return u;
 }return null;
}
function coatFields(w){
 const fields=findFields(w);const hits=fields.map(line=>({coat:color(line),line})).filter(x=>x.coat);
 if(new Set(hits.map(x=>x.coat)).size!==1)return null;
 if(!prohibited(w))return {coat:hits[0].coat,method:"wikipedia-infobox"};
 const ref=hits.map(x=>independentRef(x.line,w)).find(Boolean);
 return ref?{coat:hits[0].coat,method:"wikipedia-infobox-direct-reference",independentReference:ref}:null;
}
function birthMatches(h,w){if(!Number.isInteger(h.birthYear))return false;const y=h.birthYear;return new RegExp("(?:生年月日|生年|誕生日|foaled|birth_date|naissance|geburt|nato|nacimiento|nascimento)\\s*=\\s*[^\\r\\n]{0,150}\\b"+y+"\\b","i").test(w);}
function englishProse(h,w){
 if(prohibited(w))return null;
 const head=w.split(/^==/m)[0].slice(0,14000);
 // A named horse followed immediately by a colour and horse/sex designation; not a parent or an unnamed foal.
 const flat=clean(head).replace(/\{\{[^{}]*\}\}/g," ").replace(/\s+/g," ");
 const matches=[...flat.matchAll(/(?:^|[.!?]\s+|\n)([^.!?;]{1,100}?)\s+(?:was|is)\s+(?:an?\s+)?(?:american|british|irish|french|japanese|australian|new zealand|canadian|german|italian)?\s*(?:bred\s+)?(dark bay or brown|dark bay\/brown|dark bay|liver chestnut|chestnut|grey|gray|bay|brown|black|white)\s+(?:thoroughbred\s+)?(?:racehorse|horse|mare|filly|colt|stallion|gelding)\b/gi)];
 const c=matches.filter(m=>getNames(h).includes(norm(m[1]))).map(m=>color(m[2])).filter(Boolean);return new Set(c).size===1?{coat:c[0],method:"wikipedia-named-prose"}:null;
}
if(process.argv.includes("--self-test")){
 assert.equal(coatFields("| robe = [[bai]]").coat,"鹿毛");
 assert.equal(coatFields("| Farbe = Schimmel").coat,"芦毛");
 assert.equal(coatFields("| colour = Grey\n| color = White"),null);
 assert.equal(coatFields("| 毛色 = 栗毛\nhttps://jbis.or.jp/horse/1/"),null);
 assert.equal(coatFields("| 毛色 = 栗毛<ref>https://www.jra.go.jp/foo</ref>\nhttps://jbis.or.jp/horse/1/").coat,"栗毛");
 assert.equal(coatFields("| 毛色 = 栗毛<ref>https://www.jbis.or.jp/foo</ref>"),null);
 assert.equal(coatFields("| coat_color = Dark bay or brown").coat,"濃色系（Dark Bay/Brown）");
 assert.equal(englishProse({id:"manual-test-horse-2000",name:"テスト"},"Test Horse was a bay mare.").coat,"鹿毛");
 assert.equal(englishProse({id:"manual-test-horse-2000",name:"テスト"},"Other Horse was a bay mare."),null);
 console.log("9 second-pass parser checks PASS");process.exit(0);
}
const [root,outDir]=process.argv.slice(2);if(!root||!outDir)throw Error("Usage: node tools/collect-coats-pass2.mjs publication output");
const bytes=await readFile(root+"/preview/alpha-registry.json"),data=JSON.parse(bytes),old=(await import("file://"+root+"/preview/coat-bulk.generated.mjs")).BULK_COATS,manual=(await import("file://"+root+"/preview/real-coats.mjs")).COAT_CANDIDATES;
const unknown=data.horses.filter(h=>!h.coat&&!old[h.id]&&!manual[h.id]);assert.equal(unknown.length,2561);
const results={},seen=new Set(),byLanguage={},queue=Object.fromEntries(langs.map(l=>[l,[]])),eById=new Map(),colorItems=new Map();
const direct={"Q900906":"鹿毛","Q1145422":"芦毛","Q1237438":"白毛","Q1406070":"栗毛"};
function put(h,c){if(!results[h.id]){results[h.id]=c;byLanguage[c.language??"wd"]=(byLanguage[c.language??"wd"]??0)+1;}}
function addEntity(h,e){if(!e||e.missing!==undefined)return;if(Number.isInteger(h.birthYear)&&yearOf(e).length&&!yearOf(e).includes(h.birthYear))return;eById.set(h.id,{h,e});for(const lang of langs){const title=e.sitelinks?.[lang+"wiki"]?.title;if(title)queue[lang].push({h,title,q:e.id});}}
const qmap=new Map(unknown.filter(h=>/^wikidata-Q\d+$/.test(h.id)).map(h=>[h.id.slice(9),h]));
for(const ids of chunk([...qmap.keys()],40)){try{const j=await api("wd",{action:"wbgetentities",ids:ids.join("|"),props:"claims|labels|aliases|sitelinks",languages:"ja|en",sitefilter:langs.map(l=>l+"wiki").join("|")});for(const id of ids){seen.add(qmap.get(id).id);addEntity(qmap.get(id),j.entities?.[id]);}}catch(e){apiErrors.push({stage:"wikidata",ids,error:String(e)});}}
const manualRows=unknown.filter(h=>!/^wikidata-Q\d+$/.test(h.id));
for(const h of manualRows){seen.add(h.id);if(!Number.isInteger(h.birthYear))continue;queue.ja.push({h,title:h.name,q:null});const slug=h.id.replace(/^(manual-|wiki-en-)/,"").replace(/-\d{4}$/,"").replaceAll("-"," ");if(slug&&slug!==h.id)queue.en.push({h,title:slug.replace(/\b\w/g,x=>x.toUpperCase()),q:null});const hint=h.source?.referenceHint??h.source?.fields?.name?.url;try{const u=new URL(hint);const l=u.hostname.split(".")[0];if(langs.includes(l)&&u.hostname===l+".wikipedia.org"&&u.pathname.startsWith("/wiki/"))queue[l].push({h,title:decodeURIComponent(u.pathname.slice(6)).replaceAll("_"," "),q:null});}catch{}}
for(const lang of ["ja","en"]){const tasks=queue[lang].filter(x=>!x.q);for(const group of chunk(tasks,30)){try{const j=await api("wd",{action:"wbgetentities",sites:lang+"wiki",titles:[...new Set(group.map(x=>x.title))].join("|"),redirects:"yes",props:"claims|labels|aliases|sitelinks",languages:"ja|en",sitefilter:langs.map(l=>l+"wiki").join("|")});for(const x of group){const es=Object.values(j.entities??{}).filter(e=>identify(x.h,e));if(es.length===1){x.q=es[0].id;addEntity(x.h,es[0]);}}}catch(e){apiErrors.push({stage:"manual-identity-"+lang,ids:group.map(x=>x.h.id),error:String(e)});}}}
const colorIds=[...new Set([...eById.values()].flatMap(({e})=>claims(e,"P462").map(s=>val(s)?.id)).filter(Boolean))];
for(const ids of chunk(colorIds,40)){try{const j=await api("wd",{action:"wbgetentities",ids:ids.join("|"),props:"claims|labels",languages:"en|ja"});for(const e of Object.values(j.entities??{})){const isCoat=[...claims(e,"P31"),...claims(e,"P279")].some(s=>val(s)?.id==="Q876459");if(isCoat){const c=direct[e.id]??color(e.labels?.ja?.value)??color(e.labels?.en?.value);if(c)colorItems.set(e.id,c);}}}catch(e){apiErrors.push({stage:"color-items",ids,error:String(e)});}}
for(const {h,e} of eById.values()){const a=claims(e,"P462"),cs=[...new Set(a.map(s=>direct[val(s)?.id]??colorItems.get(val(s)?.id)).filter(Boolean))];if(a.length&&cs.length===1&&e.lastrevid&&a.every(s=>(direct[val(s)?.id]??colorItems.get(val(s)?.id))===cs[0]&&!prohibited(JSON.stringify(s))))put(h,{coat:cs[0],source:"https://www.wikidata.org/w/index.php?oldid="+e.lastrevid,entity:e.id,method:"wikidata-P462",license:"CC0-1.0",referenceReview:"candidate"});}
console.log("Identity and Wikidata stage",JSON.stringify({matched:Object.keys(results).length,entityMatches:eById.size,queues:Object.fromEntries(langs.map(l=>[l,queue[l].length]))}));
for(const lang of langs){
 const uniq=new Map(queue[lang].map(x=>[x.h.id+"|"+x.title,x]));
 for(const batch of chunk([...uniq.values()],16)){
 const pending=batch.filter(x=>!results[x.h.id]);if(!pending.length)continue;
 try{const j=await api(lang,{action:"query",titles:[...new Set(pending.map(x=>x.title))].join("|"),redirects:1,prop:"revisions|pageprops",rvprop:"ids|content",rvslots:"main"});
 const pages=j.query?.pages??[],redirects=new Map([...(j.query?.normalized??[]),...(j.query?.redirects??[])].map(x=>[x.from,x.to]));
 for(const {h,title,q} of pending){if(results[h.id])continue;let t=title;for(let i=0;i<5&&redirects.has(t);i++)t=redirects.get(t);const p=pages.find(p=>p.title===t),rev=p?.revisions?.[0],w=rev?.slots?.main?.content??"",pageQ=p?.pageprops?.wikibase_item;if(!rev?.revid||!pageQ)continue;
 if(q?pageQ!==q:(!getNames(h).includes(norm(p.title))||!birthMatches(h,w)))continue;
 const hit=coatFields(w)??(lang==="en"?englishProse(h,w):null);if(!hit)continue;
 put(h,{...hit,source:"https://"+lang+".wikipedia.org/w/index.php?oldid="+rev.revid,entity:pageQ,method:hit.method,language:lang,license:"CC-BY-SA-4.0",referenceReview:"candidate"});
 }
 }catch(e){apiErrors.push({stage:lang,ids:pending.map(x=>x.h.id),error:String(e)});}
 }
 console.log("Language",lang,"total newly collected",Object.keys(results).length);
}
const validIds=new Set(unknown.map(h=>h.id));for(const [id,c] of Object.entries(results)){assert.ok(validIds.has(id));assert.ok(Object.values(COLOR).includes(c.coat));assert.ok(/^https:\/\/(?:www\.wikidata\.org|(?:ja|en|fr|de|it|es|pt|zh)\.wikipedia\.org)\/w\/index\.php\?oldid=\d+$/.test(c.source));if(id.startsWith("wikidata-"))assert.equal(c.entity,id.slice(9));}
const merged={...old,...results};assert.equal(Object.keys(merged).length,Object.keys(old).length+Object.keys(results).length);
const count=469+Object.keys(results).length;
const report={registryCount:3030,registrySha256:createHash("sha256").update(bytes).digest("hex"),target:unknown.length,attempted:seen.size,newCount:Object.keys(results).length,known:count,remaining:3030-count,byLanguage,apiErrors,records:results,unknown:unknown.filter(h=>!results[h.id]).map(h=>h.id)};
await mkdir(outDir,{recursive:true});await writeFile(outDir+"/coat-pass2-report.json",JSON.stringify(report,null,2)+"\n");await writeFile(outDir+"/coat-bulk.generated.mjs","// Source-linked candidate overlay. Registry and save key unchanged.\nexport const BULK_COATS="+JSON.stringify(merged,null,2)+";\n");
console.log(JSON.stringify({...report,records:undefined,unknown:undefined,apiErrors:report.apiErrors.length}));