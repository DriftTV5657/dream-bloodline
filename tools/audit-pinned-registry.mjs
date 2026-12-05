import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {openReviewRegistry,sourceDetails} from "../preview/registry-bridge.mjs";
const input=process.argv[2];if(!input)throw Error("Supply pinned review registry JSON");
const bytes=await readFile(input),raw=JSON.parse(bytes),reg=openReviewRegistry(raw);
const rows=raw.horses,byId=new Map(rows.map(h=>[h.id,h]));
const stats={records:rows.length,publicationApproved:0,missingBirth:0,missingSire:0,missingDam:0,completeFiveGenerations:0,knownFiveGenerationSlots:0,missingAllowedSource:0,missingFieldReview:0,sourceAliasRecords:0,byProvenance:{}};
const norm=x=>String(x??"").normalize("NFKC").toLowerCase().replace(/[\s・'’.-]/g,"");
const names=new Map(),queue=[];
function count(id,depth){if(!id||!depth)return 0;const h=byId.get(id);return 1+count(h.parents.sire,depth-1)+count(h.parents.dam,depth-1);}
for(const h of rows){
 const flags=[],sources=sourceDetails(h),known=count(h.parents.sire,5)+count(h.parents.dam,5);
 stats.byProvenance[h.provenance]=(stats.byProvenance[h.provenance]??0)+1;
 stats.publicationApproved+=Number(h.publicationApproved===true);
 stats.knownFiveGenerationSlots+=known;stats.completeFiveGenerations+=Number(known===62);
 if(h.birthYear===null){stats.missingBirth++;flags.push("birth_unknown");}
 if(!h.parents.sire){stats.missingSire++;flags.push("sire_unknown");}
 if(!h.parents.dam){stats.missingDam++;flags.push("dam_unknown");}
 if(!sources.length){stats.missingAllowedSource++;flags.push("no_displayable_source_url");}
 if(h.provenance==="source_reviewed"){
  for(const k of ["name","sex","birthYear","coat","sire","dam"]){
   const value=["sire","dam"].includes(k)?h.parentHints?.[k]:h[k],f=h.source?.fields?.[k];
   if(value!=null&&(!f?.url||!f.evidence||f.independentOfJBIS!==true||f.review!=="approved"||!f.license)){stats.missingFieldReview++;flags.push("missing_field_review:"+k);}
  }
 }else flags.push("individual_fact_review_pending");
 flags.push("publication_rights_pending");
 const labels=[h.source?.labels?.ja,h.source?.labels?.en,h.source?.english].filter(x=>typeof x==="string"&&x.trim());
 if(labels.length)stats.sourceAliasRecords++;
 for(const n of new Set([h.name,...labels].map(norm).filter(Boolean))){
  if(!names.has(n))names.set(n,[]);names.get(n).push(h.id);
 }
 queue.push({id:h.id,name:h.name,provenance:h.provenance,knownFiveGenerationSlots:known,sourceCount:sources.length,flags});
}
const collisionCandidates=[...names.entries()].filter(([,ids])=>ids.length>1).map(([key,ids])=>({key,ids}));
assert.equal(reg.count,3030);assert.equal(stats.publicationApproved,0);
assert.equal(stats.knownFiveGenerationSlots,raw.stats.after.knownFiveGenerationSlots);
const report={status:"BLOCKED",publicationApproved:false,sourceSha256:createHash("sha256").update(bytes).digest("hex"),sourceRef:"c3a1382f2e6126e1f50f6f1690b2eb70d727c22d",stats,collisionCandidates,queue,limitations:["Structural and provenance-metadata check only, not factual or rights verification.","Missing links stay unknown. Name/alias overlaps are not proof of duplicate identity.","Review data and fictional gameplay profiles must not be distributed as approved facts."]};
await mkdir("qa-report",{recursive:true});await writeFile("qa-report/registry-audit.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({status:report.status,stats,collisionGroups:collisionCandidates.length,sourceSha256:report.sourceSha256}));
