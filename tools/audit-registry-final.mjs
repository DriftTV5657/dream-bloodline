import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const r=read('review/generated/unified-registry.json'),rows=r.horses,byId=new Map(rows.map(h=>[h.id,h]));
const stats={total:rows.length,bySource:{},missingBirth:0,missingSire:0,missingDam:0,bothParents:0,exactDuplicates:0,identityReviewCandidates:0,sourceErrors:0,cycles:0,invalidLinks:0};
const identities=new Map(),duplicates=[],names=new Set();
const key=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s'’\-・.()]/g,'');
for(const h of rows){
 stats.bySource[h.provenance]=(stats.bySource[h.provenance]||0)+1;if(!h.birthYear)stats.missingBirth++;
 if(!h.parents.sire)stats.missingSire++;if(!h.parents.dam)stats.missingDam++;if(h.parents.sire&&h.parents.dam)stats.bothParents++;
 const nk=key(h.name);if(names.has(nk))stats.exactDuplicates++;names.add(nk);
 for(const alias of new Set([h.name,h.source?.labels?.ja,h.source?.labels?.en].filter(Boolean).map(key))){
  const k=alias+'|'+(h.birthYear||'?');const prior=identities.get(k);if(prior&&prior.id!==h.id)duplicates.push({a:prior.id,b:h.id,alias});else identities.set(k,h);
 }
 if(h.provenance==='wikidata_cc0'&&(!h.source?.url||!h.source?.revisionUrl||h.source.license!=='CC0-1.0'))stats.sourceErrors++;
 for(const [side,sex] of [['sire','M'],['dam','F']])if(h.parents[side]){const p=byId.get(h.parents[side]);if(!p||p.sex!==sex||p.id===h.id||p.birthYear&&h.birthYear&&p.birthYear>=h.birthYear)stats.invalidLinks++;}
 const seen=new Set(),active=new Set();function visit(id){if(!id||seen.has(id))return false;if(active.has(id))return true;active.add(id);const x=byId.get(id);const cycle=x&&(visit(x.parents.sire)||visit(x.parents.dam));active.delete(id);seen.add(id);return cycle;}if(visit(h.id))stats.cycles++;
}
stats.identityReviewCandidates=duplicates.length;
assert.equal(byId.size,rows.length);assert.equal(stats.cycles,0);assert.equal(stats.invalidLinks,0);assert.equal(stats.sourceErrors,0);
const conflicts=r.diagnostics.filter(x=>!['unknown_parent','unregistered_parent'].includes(x.reason));
const report={status:'development_only_not_for_publication',publicationApproved:false,stats,conflicts,duplicates,limitations:['Structural audit only; identities and historical facts are not independently verified.','Manual records and unresolved ancestry need individual review.','Wikidata CC0 attribution does not verify upstream sources.']};
writeFileSync('review/generated/final-data-audit.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
