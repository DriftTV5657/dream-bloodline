import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const base=read('review/generated/unified-registry.json'),manifest=read('review/identity-corrections.json');
assert.equal(base.publicationApproved,false);assert.equal(manifest.publicationApproved,false);
for(const [p,hash] of Object.entries(manifest.baseHashes))assert.equal(createHash('sha256').update(readFileSync(p)).digest('hex'),hash,'Source snapshot changed: '+p);
const rows=structuredClone(base.horses),map=new Map(rows.map(x=>[x.id,x])),aliases={};
const evidence=s=>{assert.match(s.url,/^https:\/\/en\.wikipedia\.org\/w\/index\.php\?oldid=\d+$/);assert.equal(s.publicationApproved,false);assert.equal(s.license,'CC-BY-SA-4.0');return s;};
for(const a of manifest.additions){
 assert(!map.has(a.id));assert(!rows.some(x=>x.name===a.name));
 const h={id:a.id,name:a.name,sex:a.sex,birthYear:a.birthYear,coat:null,provenance:'wiki_review_candidate',source:{review:evidence(a.source),english:a.english},parents:{sire:null,dam:null},parentHints:a.parentHints,parentEntities:{sire:null,dam:null},simulationRole:a.sex==='F'?'hypothetical_dam':'hypothetical_sire',actualBreedingStatus:'not_verified',publicationApproved:false};
 rows.push(h);map.set(h.id,h);
}
for(const m of manifest.merges){
 const a=map.get(m.keep),b=map.get(m.remove);
 assert(a&&b&&a.sex===m.sex&&b.sex===m.sex&&a.birthYear===m.birthYear&&(!b.birthYear||b.birthYear===m.birthYear));
 assert.equal(b.source.url,m.identityUrl);
 a.source={...a.source,identityReview:evidence(m.source),identityUrl:m.identityUrl,mergedCandidateIds:[b.id]};
 a.parents={...m.parents};a.provenance='wiki_review_candidate';aliases[b.id]=a.id;map.delete(b.id);
}
for(const c of manifest.corrections){
 const h=map.get(c.id),p=map.get(c.parent),wrong=map.get(c.reject);
 assert(h&&p&&wrong&&p.sex==='F'&&wrong.birthYear>h.birthYear&&p.birthYear<h.birthYear);
 h.parents[c.field]=p.id;h.source={...h.source,correctedLink:{field:c.field,source:evidence(c.source),rejectedId:c.reject}};h.provenance='wiki_review_candidate';
}
const result=rows.filter(h=>map.has(h.id));
for(const h of result)for(const side of ['sire','dam'])if(aliases[h.parents[side]])h.parents[side]=aliases[h.parents[side]];
const known=rs=>rs.reduce((n,h)=>n+Number(Boolean(h.parents.sire))+Number(Boolean(h.parents.dam)),0);
for(const h of result){
 assert.equal(h.publicationApproved,false);
 for(const [side,sex] of [['sire','M'],['dam','F']])if(h.parents[side]){
  const p=map.get(h.parents[side]);assert(p&&p.id!==h.id&&p.sex===sex,'Invalid '+h.id+' '+side);assert(!p.birthYear||!h.birthYear||p.birthYear<h.birthYear,'Invalid parent age '+h.id);
 }
 const visit=(id,path)=>{if(!id)return;assert(!path.has(id),'Pedigree cycle: '+id);const p=map.get(id),next=new Set([...path,id]);visit(p.parents.sire,next);visit(p.parents.dam,next);};
 visit(h.id,new Set());
}
assert.equal(result.length,base.horses.length-manifest.merges.length+manifest.additions.length);
assert.equal(map.get('manual-somethingroyal-1952').parents.dam,'review-imperatrice-1938');
assert.equal(map.get('wikidata-Q123412059').birthYear,2018);
assert.equal(map.get('manual-bold-ruler-1954').parents.dam,'review-miss-disco-1944');
assert(base.horses.some(h=>h.id==='wikidata-Q4939078'));assert(base.horses.some(h=>h.id==='wikidata-Q6145306'));
const stats={before:base.horses.length,after:result.length,merged:manifest.merges.length,added:manifest.additions.length,correctedLinks:manifest.corrections.length,linksBefore:known(base.horses),linksAfter:known(result),bothParentsBefore:base.horses.filter(h=>h.parents.sire&&h.parents.dam).length,bothParentsAfter:result.filter(h=>h.parents.sire&&h.parents.dam).length};
writeFileSync('review/generated/corrected-registry-candidate.json',JSON.stringify({schemaVersion:1,status:'review_only_not_for_publication',publicationApproved:false,stats,aliases,horses:result,limitations:manifest.limitations})+'\n');
console.log(JSON.stringify({reviewCandidate:stats,aliases,publicationApproved:false,legacyUnchanged:true}));
