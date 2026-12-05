import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {COAT_CANDIDATES,coatIllustration} from "../preview/real-coats.mjs";
// Input and output remain separate from the original registry and its storage hash.
const accepted=new Set(["鹿毛","黒鹿毛","青鹿毛","青毛","栗毛","栃栗毛","芦毛","白毛","濃色系（Dark Bay）","濃色系（Brown）","濃色系（Dark Bay/Brown）","濃色系（Black/Brown）","濃色系（Black）"]);
function safeSource(source){
 try{const u=new URL(source);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&["ja.wikipedia.org","en.wikipedia.org","www.wikidata.org"].includes(u.hostname)&&u.pathname==="/w/index.php"&&/^\d+$/.test(u.searchParams.get("oldid")??"");}catch{return false;}
}
export function validateOverlay(raw,report){
 if(!Array.isArray(raw.horses)||new Set(raw.horses.map(h=>h.id)).size!==raw.horses.length)throw Error("Invalid registry");
 if(report.schemaVersion!==1||report.registryCount!==raw.horses.length||!report.records||Array.isArray(report.records)||report.matched!==Object.keys(report.records).length)throw Error("Invalid collection report");
 const ids=new Map(raw.horses.map(h=>[h.id,h])),out={},reject=[];
 for(const [id,c] of Object.entries(report.records)){
  const h=ids.get(id);
  if(!h||!accepted.has(c?.coat)||!safeSource(c?.source)||!["wikidata-P462","wikipedia-infobox"].includes(c?.method)||c?.referenceReview!=="candidate"||!["CC0-1.0","CC-BY-SA-4.0"].includes(c?.license)|| (id.startsWith("wikidata-")&&c.entity!==id.slice(9))){reject.push(id);continue;}
  if(h.coat&&h.coat!==c.coat){reject.push(id);continue;}
  out[id]=c;
 }
 if(reject.length)throw Error("Invalid coat rows: "+reject.join(", "));
 const coverage={registry:ids.size,original:0,manualCandidates:0,bulkCandidates:0,missing:0,byCoat:{},withoutMatchingArt:0};
 for(const h of ids.values()){
  const coat=h.coat??out[h.id]?.coat??COAT_CANDIDATES[h.id]?.[0];
  if(h.coat)coverage.original++;else if(out[h.id])coverage.bulkCandidates++;else if(COAT_CANDIDATES[h.id])coverage.manualCandidates++;else coverage.missing++;
  if(coat){coverage.byCoat[coat]=(coverage.byCoat[coat]??0)+1;if(coatIllustration(coat)===null)coverage.withoutMatchingArt++;}
 }
 return {out,coverage,unmatchedManualIds:Object.keys(COAT_CANDIDATES).filter(id=>!ids.has(id))};
}
if(process.argv.includes("--self-test")){
 const raw={horses:[{id:"wikidata-Q1",coat:null},{id:"manual-x",coat:null}]},c={coat:"栗毛",source:"https://www.wikidata.org/w/index.php?oldid=123",entity:"Q1",method:"wikidata-P462",license:"CC0-1.0",referenceReview:"candidate"},r={schemaVersion:1,registryCount:2,matched:1,records:{"wikidata-Q1":c}};
 assert.equal(validateOverlay(raw,r).coverage.bulkCandidates,1);assert.equal(validateOverlay(raw,r).coverage.missing,1);
 for(const edit of [{entity:"Q2"},{coat:"unknown"},{source:"https://jbis.jp/"},{source:"https://en.wikipedia.org/wiki/horse"},{referenceReview:"approved"}])assert.throws(()=>validateOverlay(raw,{...r,records:{"wikidata-Q1":{...c,...edit}}}));
 assert.throws(()=>validateOverlay(raw,{...r,records:{wrong:c}}));assert.throws(()=>validateOverlay(raw,{...r,matched:2}));console.log("9 overlay checks passed");
}else{
 const [registry,report,modulePath]=process.argv.slice(2);if(!registry||!report||!modulePath)throw Error("Usage: node tools/validate-coat-overlay.mjs registry.json coat-bulk.json preview/coat-bulk.generated.mjs");
 const bytes=await readFile(registry),raw=JSON.parse(bytes),result=validateOverlay(raw,JSON.parse(await readFile(report,"utf8")));
 const manifest={...result.coverage,registrySha256:createHash("sha256").update(bytes).digest("hex"),unmatchedManualIds:result.unmatchedManualIds};
 const moduleText="// Source-linked candidate overlay; original registry unchanged.\nexport const BULK_COATS="+JSON.stringify(result.out,null,2)+";\n";
 await writeFile(modulePath,moduleText);console.log(JSON.stringify(manifest,null,2));
}
