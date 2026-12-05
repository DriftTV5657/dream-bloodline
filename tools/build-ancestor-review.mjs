import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const base=read('review/generated/corrected-registry-candidate.json'),m=read('review/ancestor-review.json');
assert.equal(base.publicationApproved,false);assert.equal(m.publicationApproved,false);
const rows=structuredClone(base.horses),map=new Map(rows.map(x=>[x.id,x]));
const normalized=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s・'’.\-]/g,'');
const sourceCheck=u=>assert.match(u,/^https:\/\/en\.wikipedia\.org\/wiki\/[^\s]+$/);
for(const a of m.additions){
 assert(!map.has(a.id));assert(!rows.some(h=>normalized(h.name)===normalized(a.name)));assert(['M','F'].includes(a.sex));
 assert(a.birthYear===null||Number.isInteger(a.birthYear));assert(a.sources.length);a.sources.forEach(sourceCheck);
 const h={id:a.id,name:a.name,sex:a.sex,birthYear:a.birthYear,coat:null,provenance:'wiki_review_candidate',source:{urls:a.sources,license:m.license,checkedOn:a.checkedOn??m.checkedOn,note:a.note,english:a.english,upstreamRightsReviewed:false},parents:{sire:null,dam:null},parentHints:a.parentHints,parentEntities:{sire:null,dam:null},simulationRole:a.sex==='F'?'hypothetical_dam':'hypothetical_sire',actualBreedingStatus:'not_verified',publicationApproved:false};
 rows.push(h);map.set(h.id,h);
}
let addedLinks=0;
for(const l of m.links){
 sourceCheck(l.source);const h=map.get(l.child),p=map.get(l.parent);assert(h&&p);assert(['sire','dam'].includes(l.side));assert.equal(p.sex,l.side==='sire'?'M':'F');assert(h.id!==p.id);
 assert(!h.birthYear||!p.birthYear||p.birthYear<h.birthYear);
 assert(!h.parents[l.side]||h.parents[l.side]===p.id,'Unreviewed conflicting link '+h.id);
 if(!h.parents[l.side])addedLinks++;
 h.parents[l.side]=p.id;h.ancestorReviewLinks={...h.ancestorReviewLinks,[l.side]:{parent:p.id,url:l.source,checkedOn:l.checkedOn??m.checkedOn,license:m.license,publicationApproved:false}};
}
const ancestors=(map,id,depth,path=new Set())=>{if(!id||depth<0)return 0;assert(!path.has(id),'Pedigree cycle');const h=map.get(id);assert(h);const next=new Set([...path,id]);return 1+ancestors(map,h.parents.sire,depth-1,next)+ancestors(map,h.parents.dam,depth-1,next);};
const metrics=(hs)=>{const mm=new Map(hs.map(h=>[h.id,h]));let slots=0,both=0,complete=0;for(const h of hs){const n=ancestors(mm,h.parents.sire,4)+ancestors(mm,h.parents.dam,4);slots+=n;both+=Number(Boolean(h.parents.sire&&h.parents.dam));complete+=Number(n===62);}return {total:hs.length,links:hs.reduce((n,h)=>n+Number(Boolean(h.parents.sire))+Number(Boolean(h.parents.dam)),0),bothParents:both,knownFiveGenerationSlots:slots,completeFiveGenerations:complete};};
for(const h of rows){assert.equal(h.publicationApproved,false);for(const [side,sex] of [['sire','M'],['dam','F']])if(h.parents[side]){const p=map.get(h.parents[side]);assert(p&&p.sex===sex);assert(!h.birthYear||!p.birthYear||p.birthYear<h.birthYear);}}
const before=metrics(base.horses),after=metrics(rows);
assert.equal(after.total,before.total+m.additions.length);assert.equal(after.links,before.links+addedLinks);
const oldIds=new Set(base.horses.map(h=>h.id));const oldMap=new Map(base.horses.map(h=>[h.id,h]));
const impacted=rows.filter(h=>oldIds.has(h.id)).map(h=>({id:h.id,name:h.name,before:ancestors(oldMap,oldMap.get(h.id).parents.sire,4)+ancestors(oldMap,oldMap.get(h.id).parents.dam,4),after:ancestors(map,h.parents.sire,4)+ancestors(map,h.parents.dam,4)})).filter(x=>x.after>x.before).sort((a,b)=>(b.after-b.before)-(a.after-a.before));
const stats={before,after,addedLinks,affectedExistingHorses:impacted.length,topImprovements:impacted.slice(0,10)};
writeFileSync('review/generated/ancestor-expanded-candidate.json',JSON.stringify({schemaVersion:1,status:'review_only_not_for_publication',publicationApproved:false,stats,aliases:base.aliases,horses:rows,limitations:m.limitations})+'\n');
console.log(JSON.stringify({ancestorReview:stats,legacyUnchanged:true,publicationApproved:false}));
