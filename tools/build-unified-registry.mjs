// Development-only unified registry; original records are not overwritten.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const norm=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase().replace(/\s*\((?:horse|racehorse|競走馬|\d{4}年生の競走馬)\)$/i,'').trim();
const Q=/^Q[1-9]\d*$/;
function build(verified,manual,wd){
 if(!Array.isArray(verified.horses)||manual.status!=='manual_draft_not_for_publication'||wd.status!=='wikidata_development_records_not_for_publication')throw Error('Invalid inputs');
 const rows=[],ids=new Map(),names=new Map(),entities=new Map();
 for(const [data,kind] of [[verified.horses,'source_reviewed'],[manual.horses,'manual_unverified'],[wd.horses,'wikidata_cc0']])for(const h of data){
  if(typeof h.name!=='string'||!h.name.trim()||typeof h.id!=='string'||!h.id||!['M','F','G'].includes(h.sex)||ids.has(h.id)||names.has(norm(h.name)))throw Error('Invalid or duplicate record '+h.id);
  if(h.birthYear!==null&&(!Number.isInteger(h.birthYear)||h.birthYear<1500||h.birthYear>2026))throw Error('Invalid year '+h.id);
  if(kind==='wikidata_cc0'){
   const s=h.source;
   if(!Q.test(s?.entity||'')||s.provider!=='Wikidata'||s.license!=='CC0-1.0'||s.url!=='https://www.wikidata.org/wiki/'+s.entity||!/^https:\/\/www\.wikidata\.org\/w\/index\.php\?oldid=\d+$/.test(s.revisionUrl)||entities.has(s.entity))throw Error('Wikidata provenance invalid '+h.id);
   if(h.id!=='wikidata-'+s.entity)throw Error('Mismatched entity '+h.id);
   entities.set(s.entity,h.id);
  }
  const r={id:h.id,name:h.name,sex:h.sex,birthYear:h.birthYear,coat:h.coat??null,provenance:kind,source:kind==='wikidata_cc0'?h.source:kind==='source_reviewed'?{fields:h.sources}:{status:'unverified',referenceHint:h.referenceHint??null},parents:{sire:null,dam:null},parentHints:{sire:h.sire??null,dam:h.dam??null},parentEntities:h.parentEntities??{sire:null,dam:null},simulationRole:h.sex==='M'?'hypothetical_sire':h.sex==='F'?'hypothetical_dam':'not_breedable',actualBreedingStatus:'not_verified',publicationApproved:false};
  rows.push(r);ids.set(r.id,r);names.set(norm(r.name),r);
 }
 const diagnostics=[];
 const ancestors=(id,target,visited=new Set())=>{if(!id||visited.has(id))return false;if(id===target)return true;visited.add(id);const p=ids.get(id)?.parents;return p?ancestors(p.sire,target,visited)||ancestors(p.dam,target,visited):false;};
 for(const r of rows)for(const [k,sex] of [['sire','M'],['dam','F']]){
  const q=r.parentEntities[k],hint=r.parentHints[k],byEntity=q?ids.get(entities.get(q)):null,byName=hint?names.get(norm(hint)):null;
  const p=byEntity||byName;
  let reason=null;
  if(byEntity&&byName&&byEntity.id!==byName.id)reason='identity_conflict';
  else if(!p)reason=q||hint?'unregistered_parent':'unknown_parent';
  else if(p.id===r.id||p.sex!==sex||r.birthYear&&p.birthYear&&p.birthYear>=r.birthYear||ancestors(p.id,r.id))reason='invalid_parent_link';
  if(reason)diagnostics.push({id:r.id,field:k,reason,entity:q,hint});
  else r.parents[k]=p.id;
 }
 const sexCounts={M:0,F:0,G:0};for(const r of rows)sexCounts[r.sex]++;
 const stats={total:rows.length,sexCounts,sourceReviewed:verified.horses.length,manualUnverified:manual.horses.length,wikidata:wd.horses.length,resolvedParentLinks:rows.length*2-diagnostics.length,unknownParentLinks:diagnostics.filter(x=>x.reason==='unknown_parent').length,unregisteredParentLinks:diagnostics.filter(x=>x.reason==='unregistered_parent').length,conflicts:diagnostics.filter(x=>!['unknown_parent','unregistered_parent'].includes(x.reason)).length,completeImmediatePedigree:rows.filter(r=>r.parents.sire&&r.parents.dam).length};
 return {schemaVersion:1,status:'development_only_not_for_publication',publicationApproved:false,stats,horses:rows,diagnostics};
}
function pedigree(registry,id,depth=5){
 if(!Number.isInteger(depth)||depth<1||depth>5)throw Error('Depth must be 1..5');
 const map=new Map(registry.horses.map(h=>[h.id,h])),entries=[];
 const root=map.get(id);if(!root)throw Error('Unknown horse');
 function visit(parent,gen,side,path){
  if(!parent){entries.push({generation:gen,side,path,id:null,reason:'unknown'});return;}
  const h=map.get(parent);if(!h){entries.push({generation:gen,side,path,id:null,reason:'unregistered'});return;}
  entries.push({generation:gen,side,path,id:h.id,name:h.name,provenance:h.provenance});
  if(gen<depth){visit(h.parents.sire,gen+1,side,path+'S');visit(h.parents.dam,gen+1,side,path+'D');}
 }
 visit(root.parents.sire,1,'sire','S');visit(root.parents.dam,1,'dam','D');
 const possible=2**(depth+1)-2;
 return {depth,entries,knownSlots:entries.filter(e=>e.id).length,possibleSlots:possible,complete:entries.filter(e=>e.id).length===possible};
}
function cross(registry,sireId,damId,depth=5){
 const m=new Map(registry.horses.map(h=>[h.id,h]));
 if(m.get(sireId)?.simulationRole!=='hypothetical_sire'||m.get(damId)?.simulationRole!=='hypothetical_dam')throw Error('Invalid hypothetical pairing');
 const a=pedigree(registry,sireId,depth-1),b=pedigree(registry,damId,depth-1);
 const A=[{id:sireId,generation:1},...a.entries.filter(e=>e.id).map(e=>({...e,generation:e.generation+1}))];
 const B=[{id:damId,generation:1},...b.entries.filter(e=>e.id).map(e=>({...e,generation:e.generation+1}))];
 const crosses=[];
 for(const id of new Set(A.map(e=>e.id))){const x=A.filter(e=>e.id===id),y=B.filter(e=>e.id===id);if(y.length)crosses.push({id,name:m.get(id).name,sireGenerations:x.map(e=>e.generation),damGenerations:y.map(e=>e.generation)});}
 return {depth,crosses,knownSlots:A.length+B.length,possibleSlots:2**(depth+1)-2,complete:a.complete&&b.complete,riskPercent:null,note:'Observed common ancestors only; missing ancestry is not evidence of an outcross. No biological risk estimate.'};
}
if(process.argv.includes('--self-test')){
 const h=(id,sex,birthYear,sire=null,dam=null)=>({id,name:id,sex,birthYear,sire,dam,coat:null});
 const v=horses=>({horses}),m={status:'manual_draft_not_for_publication',horses:[]},w={status:'wikidata_development_records_not_for_publication',horses:[]};
 const reg=build(v([h('A','M',1980),h('B','M',2000,'A'),h('C','F',2001,'A'),h('D','G',2002)]),m,w);
 assert.equal(reg.stats.total,4);assert.equal(reg.stats.resolvedParentLinks,2);
 assert.equal(cross(reg,'B','C').crosses[0].name,'A');
 assert.equal(cross(reg,'B','C').complete,false);
 assert.equal(cross(reg,'B','C').riskPercent,null);
 assert.throws(()=>cross(reg,'D','C'),/Invalid/);
 assert.throws(()=>build(v([h('A','M',1980),h('A','M',1990)]),m,w),/duplicate/);
 assert.equal(build(v([h('A','M',2000,'B'),h('B','M',1990,'A')]),m,w).stats.conflicts,1);
 console.log('8 unified registry assertions passed');
}else{
 const load=p=>JSON.parse(readFileSync(p,'utf8'));
 const reg=build(load('data/horses.json'),load('review/manual-horses.json'),load('data/wikidata-horses.json'));
 mkdirSync('review/generated',{recursive:true});
 writeFileSync('review/generated/unified-registry.json',JSON.stringify(reg)+'\n');
 const a=reg.horses.find(h=>h.name==='キタサンブラック'),b=reg.horses.find(h=>h.name==='アーモンドアイ');
 const example=a&&b?cross(reg,a.id,b.id):null;
 writeFileSync('review/generated/pedigree-audit.json',JSON.stringify({stats:reg.stats,example},null,2)+'\n');
 console.log(JSON.stringify({stats:reg.stats,example}));
}
