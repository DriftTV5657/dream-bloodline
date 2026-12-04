// CC0 Wikidata-only additions; no production release or automatic rights approval.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const norm=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const key=s=>norm(s).replace(/\s*\((?:horse|racehorse|競走馬|\d{4}年生の競走馬)\)$/i,'').trim();
const bad=s=>s.status==='jbis_reference_detected'||/jbis(?:\.|%2e)(?:or(?:\.|%2e))?jp/i.test(JSON.stringify(s.references||[]));
const q=s=>s?.value?.id??null;
const field=(r,k,convert)=>{
 const raw=r.fields?.[k]||[];
 if(raw.some(bad))return {value:null,reason:'direct_JBIS_reference'};
 const preferred=raw.filter(s=>s.rank==='preferred'),claims=preferred.length?preferred:raw;
 const vals=claims.map(convert);
 if(!vals.length||vals.some(x=>x===null)||new Set(vals).size!==1)return {value:null,reason:vals.length?'ambiguous_or_unsupported':'missing'};
 return {value:vals[0],statementIds:claims.map(s=>s.statementId),underlyingReferenceStatus:claims.every(s=>!s.references?.length)?'not_stated':'not_independently_reviewed'};
};
function project(r){
 if(!/^Q[1-9]\d*$/.test(r.id)||!Number.isSafeInteger(r.revision)||r.revision<1)return null;
 const cls=(r.fields?.instance||[]).filter(s=>!bad(s)).map(q);
 if(!cls.includes('Q726')||cls.includes('Q5'))return null;
 const name=r.labels?.ja?.trim()||r.labels?.en?.trim();
 if(!name)return null;
 const sex=field(r,'sex',s=>({Q44148:'M',Q43445:'F',Q506461:'G'})[q(s)]||null);
 if(cls.includes('Q506461')&&sex.value==='M'){sex.value='G';sex.statementIds.push(...r.fields.instance.filter(s=>q(s)==='Q506461'&&!bad(s)).map(s=>s.statementId));}
 if(!sex.value)return null;
 const birth=field(r,'birthYear',s=>{const v=s.value,m=/^\+(\d{4})-/.exec(v?.time||'');const y=m?Number(m[1]):0;return v?.precision>=9&&y>=1500&&y<=2026?y:null;});
 const sire=field(r,'sire',q),dam=field(r,'dam',q);
 if(sire.value===r.id||dam.value===r.id||(sire.value&&sire.value===dam.value))return null;
 return {id:'wikidata-'+r.id,name,sex:sex.value,birthYear:birth.value,coat:null,sire:null,dam:null,parentEntities:{sire:sire.value,dam:dam.value},labels:r.labels,source:{provider:'Wikidata',license:'CC0-1.0',entity:r.id,url:'https://www.wikidata.org/wiki/'+r.id,revisionUrl:'https://www.wikidata.org/w/index.php?oldid='+r.revision,fieldEvidence:{sex,birthYear:birth,sire,dam},identityStatementIds:r.fields.instance.filter(s=>q(s)==='Q726'&&!bad(s)).map(s=>s.statementId),underlyingSourcesIndependentlyReviewed:false},breedingEligibility:'not_verified',publicationApproved:false};
}
function build(rows,existing,target=3000){
 const byId=new Map(),reserved=new Map(existing.map(h=>[key(h.name),h])),existingIds=new Set(existing.map(h=>h.id));
 const rejected={ineligible:0,duplicateEntity:0,existingName:0,ambiguousName:0};
 const all=[];
 for(const raw of rows){if(byId.has(raw.id)){rejected.duplicateEntity++;continue;}byId.set(raw.id,raw);const r=project(raw);if(r)all.push(r);else rejected.ineligible++;}
 const frequencies=new Map();for(const r of all){const k=key(r.name);frequencies.set(k,(frequencies.get(k)||0)+1);}
 const linked=new Map(),eligible=[];
 for(const r of all){const k=key(r.name);const aliases=[r.labels.ja,r.labels.en,r.name].filter(Boolean).map(key);const matches=[...new Set(aliases.map(a=>reserved.get(a)).filter(Boolean))];
  if(matches.length){rejected.existingName++;if(matches.length===1&&frequencies.get(k)===1){const h=matches[0];if((h.sex===r.sex||h.sex==='G'&&r.sex==='M')&&(!h.birthYear||!r.birthYear||h.birthYear===r.birthYear))linked.set(r.source.entity,h);}continue;}
  if(frequencies.get(k)>1||existingIds.has(r.id)){rejected.ambiguousName++;continue;}
  eligible.push(r);
 }
 // Prefer complete records and Japanese labels; reserve a substantial female pool.
 const score=r=>Number(!!r.parentEntities.sire)*3+Number(!!r.parentEntities.dam)*5+Number(!!r.birthYear)*2+Number(!!r.labels.ja);
 eligible.sort((a,b)=>score(b)-score(a)||a.source.entity.localeCompare(b.source.entity));
 const cap=Math.max(0,target-existing.length),female=eligible.filter(r=>r.sex==='F'),other=eligible.filter(r=>r.sex!=='F');
 const desired=Math.min(female.length,Math.ceil(cap*.4));
 const selected=[...female.slice(0,desired),...other.slice(0,cap-desired)];
 const seen=new Set(selected.map(r=>r.id));for(const r of eligible){if(selected.length>=cap)break;if(!seen.has(r.id)){selected.push(r);seen.add(r.id);}}
 for(const r of selected)linked.set(r.source.entity,r);
 const byName=new Map([...existing,...selected].map(h=>[key(h.name),h]));
 const pathTo=(start,targetName,visited=new Set())=>{if(!start||visited.has(start))return false;if(start===targetName)return true;visited.add(start);const h=byName.get(start);return h?pathTo(h.sire?key(h.sire):null,targetName,visited)||pathTo(h.dam?key(h.dam):null,targetName,visited):false;};
 let resolved=0,blocked=0;
 for(const r of selected)for(const [k,s] of [['sire','M'],['dam','F']]){
  const p=linked.get(r.parentEntities[k]);if(!p)continue;
  if(p.sex!==s||p.name===r.name||(p.birthYear&&r.birthYear&&p.birthYear>=r.birthYear)||pathTo(key(p.name),key(r.name))){blocked++;continue;}
  r[k]=p.name;resolved++;
 }
 const sexCounts={M:0,F:0,G:0};for(const r of selected)sexCounts[r.sex]++;
 const stats={input:rows.length,eligible:eligible.length,existing:existing.length,added:selected.length,total:existing.length+selected.length,sexCounts,resolvedParentLinks:resolved,blockedParentLinks:blocked,missingBirthYear:selected.filter(r=>r.birthYear===null).length,missingSireId:selected.filter(r=>!r.parentEntities.sire).length,missingDamId:selected.filter(r=>!r.parentEntities.dam).length,rejected};
 if(new Set(selected.map(r=>r.source.entity)).size!==selected.length||new Set([...existing,...selected].map(r=>key(r.name))).size!==existing.length+selected.length)throw Error('Duplicate IDs or names');
 if(selected.some(r=>!r.source.revisionUrl||r.publicationApproved))throw Error('Provenance or release flag missing');
 return {schemaVersion:1,status:'wikidata_development_records_not_for_publication',license:'CC0-1.0',attribution:'Wikidata contributors; original entity and revision links per record. Missing or conflicting fields omitted. Original third-party sources not independently reviewed.',stats,horses:selected};
}
if(process.argv.includes('--self-test')){
 const s=(id)=>({value:{id},rank:'normal',statementId:'test',references:[]});
 const row={id:'Q123',revision:123,labels:{ja:'テスト馬',en:'Test horse'},fields:{instance:[s('Q726')],sex:[s('Q44148')],birthYear:[],sire:[],dam:[]}};
 assert.equal(project(row).sex,'M');assert.equal(project(row).birthYear,null);
 assert.equal(project({...row,fields:{...row.fields,sex:[{...s('Q44148'),references:[{url:'https://jbis.jp/horse/1'}]}]}}),null);
 assert.equal(project({...row,fields:{...row.fields,instance:[s('Q5')]}}),null);
 assert.equal(project({...row,fields:{...row.fields,sex:[s('Q44148'),s('Q43445')]}}),null);
 assert.equal(build([row,row],[],3).horses.length,1);
 assert.equal(build([row],[{id:'old',name:'テスト馬',sex:'M'}],3).horses.length,0);
 console.log('7 Wikidata import assertions passed');
}else{
 const load=p=>JSON.parse(readFileSync(p,'utf8'));
 const domestic=load('domestic/wikidata-review.json'),overseas=load('overseas/wikidata-review.json');
 const existing=[...load('data/horses.json').horses,...load('review/manual-horses.json').horses];
 const data=build([...domestic.rows,...overseas.rows],existing);
 writeFileSync('data/wikidata-horses.json',JSON.stringify(data,null,2)+'\n');
 console.log(JSON.stringify(data.stats));
}
