// Manual draft entries are usable only in a separate development preview.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const coats=new Set(['鹿毛','黒鹿毛','青鹿毛','栗毛','芦毛','白毛','青毛','栃栗毛']);
const norm=s=>s.normalize('NFKC').trim();
export function buildPreview(verified,manual){
 if(verified?.schemaVersion!==1||!Array.isArray(verified.horses)||manual?.schemaVersion!==1||manual.status!=='manual_draft_not_for_publication'||!Array.isArray(manual.horses))throw Error('Invalid input');
 const ids=new Set(),names=new Map(),rows=[];
 for(const [data,kind] of [[verified.horses,'source_reviewed'],[manual.horses,'manual_unverified']]){
  for(const h of data){
   if(!h||typeof h.name!=='string'||!h.name.trim()||typeof h.id!=='string'||!h.id.trim())throw Error('Missing ID or name');
   const name=norm(h.name);
   if(names.has(name)||ids.has(h.id))throw Error('Duplicate: '+name);
   if(!['M','F','G'].includes(h.sex))throw Error('Invalid sex: '+name);
   if(h.birthYear!==null&&(!Number.isInteger(h.birthYear)||h.birthYear<1500||h.birthYear>new Date().getUTCFullYear()))throw Error('Invalid birth year: '+name);
   if(h.coat!==null&&!coats.has(h.coat))throw Error('Invalid coat: '+name);
   if(kind==='manual_unverified'&&(h.entryMethod!=='manual_editor_entry'||h.sourceStatus!=='unverified'||typeof h.note!=='string'||!h.note.trim()))throw Error('Manual provenance missing: '+name);
   const parent=k=>{const s=h[k];if(s===null)return null;if(typeof s!=='string'||!s.trim())throw Error('Invalid '+k+': '+name);return norm(s);};
   const sire=parent('sire'),dam=parent('dam');
   if(sire===name||dam===name||(sire!==null&&sire===dam))throw Error('Invalid parents: '+name);
   const row={id:h.id,name,sex:h.sex,birthYear:h.birthYear,coat:h.coat,sire,dam,provenance:kind,publicationApproved:false};
   ids.add(h.id);names.set(name,row);rows.push(row);
  }
 }
 for(const h of rows){
  for(const [p,sex] of [[h.sire,'M'],[h.dam,'F']]){
   if(p===null||!names.has(p))continue;
   const a=names.get(p);
   if(a.sex!==sex)throw Error('Parent sex mismatch: '+h.name);
   if(a.birthYear!==null&&h.birthYear!==null&&a.birthYear>=h.birthYear)throw Error('Parent birth year mismatch: '+h.name);
  }
 }
 const active=new Set(),done=new Set();
 function visit(name){if(name===null||!names.has(name)||done.has(name))return;if(active.has(name))throw Error('Pedigree cycle: '+name);active.add(name);const h=names.get(name);visit(h.sire);visit(h.dam);active.delete(name);done.add(name);}
 for(const h of rows)visit(h.name);
 const unresolved=rows.flatMap(h=>['sire','dam'].filter(k=>h[k]===null||!names.has(h[k])).map(k=>({horse:h.name,field:k,value:h[k]})));
 return {schemaVersion:1,status:'development_preview_not_for_publication',publicationApproved:false,counts:{sourceReviewed:verified.horses.length,manualUnverified:manual.horses.length,total:rows.length,unresolvedParentLinks:unresolved.length},horses:rows,unresolved};
}
if(process.argv.includes('--self-test')){
 const a={id:'a',name:'A',sex:'M',birthYear:1980,coat:null,sire:null,dam:null};
 const b={...a,id:'b',name:'B',birthYear:2000,sire:'A',entryMethod:'manual_editor_entry',sourceStatus:'unverified',note:'synthetic'};
 const v=horses=>({schemaVersion:1,horses}),m=horses=>({schemaVersion:1,status:'manual_draft_not_for_publication',horses});
 const p=buildPreview(v([a]),m([b]));
 assert.equal(p.counts.total,2);assert.equal(p.horses[1].provenance,'manual_unverified');assert.equal(p.publicationApproved,false);
 assert.throws(()=>buildPreview(v([a]),m([{...b,name:'Ａ'}])),/Duplicate/);
 assert.throws(()=>buildPreview(v([a]),m([{...b,dam:'A'}])),/Invalid parents|Parent sex/);
 assert.throws(()=>buildPreview(v([a]),m([{...b,birthYear:1970}])),/birth year/);
 assert.throws(()=>buildPreview(v([a]),m([{...b,sourceStatus:'approved'}])),/provenance/);
 assert.throws(()=>buildPreview(v([{...a,birthYear:null,sire:'B'}]),m([{...b,birthYear:null}])),/cycle/);
 console.log('8 manual preview assertions passed');
}else{
 const preview=buildPreview(JSON.parse(readFileSync('data/horses.json','utf8')),JSON.parse(readFileSync('review/manual-horses.json','utf8')));
 writeFileSync('manual-development-preview.json',JSON.stringify(preview,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify(preview.counts));
}
