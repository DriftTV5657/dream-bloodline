import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const reg=read('review/generated/unified-registry.json'),profiles=read('review/generated/game-profiles.json'),audit=read('review/generated/final-data-audit.json');
const rows=reg.horses,map=new Map(rows.map(h=>[h.id,h])),pm=new Map(profiles.profiles.map(h=>[h.id,h]));
const originalFiles=['data/horses.json','review/manual-horses.json','data/wikidata-horses.json'];
const hashes=Object.fromEntries(originalFiles.map(p=>[p,createHash('sha256').update(readFileSync(p)).digest('hex')]));
const source=read(originalFiles[2]),sourceById=new Map(source.horses.map(h=>[h.id,h]));
const stats={total:rows.length,manualNeedsReview:0,sourceReviewed:0,wikidataRecords:0,reviewedMissingFieldEvidence:0,wikidataMissingEvidenceMetadata:0,noBirth:0,noSire:0,noDam:0,completeFiveGenerations:0,fullyApproved:0,profileErrors:0,possibleNameCollisions:0};
const queue=[],names=new Map();
const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s*\([^)]*\)\s*$/,'').replace(/[\s'’・.\-]/g,'');
function ancestors(id,depth){if(!id||!map.has(id))return 0;if(depth===0)return 1;const h=map.get(id);return 1+ancestors(h.parents.sire,depth-1)+ancestors(h.parents.dam,depth-1);}
for(const h of rows){
 const flags=[];
 if(h.provenance==='manual_unverified'){stats.manualNeedsReview++;flags.push('manual_field_verification_required');}
 else if(h.provenance==='source_reviewed'){
  stats.sourceReviewed++;
  for(const k of ['name','sex','birthYear','coat','sire','dam']){
   const value=k==='sire'||k==='dam'?h.parentHints[k]:h[k];if(value==null)continue;
   const f=h.source?.fields?.[k];
   if(!f?.url||!f.evidence||f.independentOfJBIS!==true||f.review!=='approved'||!f.license){stats.reviewedMissingFieldEvidence++;flags.push('missing_review_metadata:'+k);}
  }
  flags.push('publication_rights_review_required');
 }else if(h.provenance==='wikidata_cc0'){
  stats.wikidataRecords++;const raw=sourceById.get(h.id);
  if(!raw?.source?.entity||!raw.source.revisionUrl){stats.wikidataMissingEvidenceMetadata++;flags.push('missing_wikidata_metadata');}
  flags.push('individual_identity_and_claim_review_required');
 }else flags.push('unknown_provenance');
 if(!h.birthYear){stats.noBirth++;flags.push('birth_unknown');}
 if(!h.parents.sire){stats.noSire++;flags.push('sire_unresolved');}
 if(!h.parents.dam){stats.noDam++;flags.push('dam_unresolved');}
 const known=ancestors(h.parents.sire,4)+ancestors(h.parents.dam,4);
 if(known===62)stats.completeFiveGenerations++;
 if(h.publicationApproved===true)stats.fullyApproved++;
 const p=pm.get(h.id);
 if(!p||p.origin!=='fictional_game_balance'||['speed','stamina','power','temperament','durability','turf','dirt','wet'].some(k=>!Number.isFinite(p[k])||p[k]<0||p[k]>100)){stats.profileErrors++;flags.push('profile_error');}
 const n=normalize(h.name);if(!names.has(n))names.set(n,[]);names.get(n).push({id:h.id,name:h.name,year:h.birthYear,sex:h.sex});
 queue.push({id:h.id,name:h.name,provenance:h.provenance,knownFiveGenerationSlots:known,flags});
}
const possibleCollisions=[...names.values()].filter(x=>x.length>1);
stats.possibleNameCollisions=possibleCollisions.length;
assert.equal(map.size,rows.length);assert.equal(pm.size,map.size);assert.equal(stats.profileErrors,0);
assert.equal(reg.publicationApproved,false);assert.equal(stats.fullyApproved,0);
const report={status:'BLOCKED',publicationApproved:false,stats,hashes,possibleCollisions,knownConflicts:audit.conflicts,blockers:['Per-record factual identity and claims not independently established for all 3000 entries','Manual records lack verified field provenance','Duplicate candidates and unresolved/contradictory ancestry need review','Release dataset and historic save migration not designed or approved','Public usage/naming and attribution review pending','Actual device audio, storage and performance checks pending'],limitations:['Name collisions are candidates, not proof of identity.','Unknown parent links may remain unknown; never fabricate ancestry.','Structural checks do not verify Wikipedia/Wikidata claim accuracy or source rights.','All ability profiles are seeded fictional placeholders, not factual ratings.'],queue};
writeFileSync('review/generated/release-readiness.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({releaseStatus:report.status,stats,possibleCollisions,knownConflicts:report.knownConflicts,hashes}));
