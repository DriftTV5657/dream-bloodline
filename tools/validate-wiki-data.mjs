// Node.js 18+; no network. Reject unreviewed facts, restrict source hosts, keep unknown values null.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const fields=['name','sex','birthYear','coat','sire','dam'];
const coats=new Set(['鹿毛','黒鹿毛','青鹿毛','栗毛','芦毛','白毛','青毛','栃栗毛']);
export function validate(data){
 const errors=[], ids=new Set(), names=new Set();
 if(data?.schemaVersion!==1||!Array.isArray(data?.horses))return ['invalid schema'];
 for(const [i,h] of data.horses.entries()){
  const fail=m=>errors.push('row '+(i+1)+': '+m);
  if(!h||typeof h!=='object'){fail('invalid row');continue;}
  if(typeof h.id!=='string'||!h.id||ids.has(h.id))fail('missing or duplicate id');ids.add(h.id);
  if(typeof h.name!=='string'||!h.name.trim()||names.has(h.name))fail('missing or duplicate name');names.add(h.name);
  if(!['M','F','G'].includes(h.sex))fail('invalid or unknown sex');
  if(h.birthYear!==null&&(!Number.isInteger(h.birthYear)||h.birthYear<1500||h.birthYear>2026))fail('invalid birth year');
  if(h.coat!==null&&!coats.has(h.coat))fail('invalid coat');
  if(h.sire===h.name||h.dam===h.name||(h.sire!==null&&h.sire===h.dam))fail('invalid parent relation');
  for(const k of ['sire','dam'])if(h[k]!==null&&(typeof h[k]!=='string'||!h[k].trim()))fail('invalid '+k);
  for(const k of fields){
   if(h[k]===undefined){fail('missing '+k);continue;}
   if(h[k]===null)continue;
   const p=h.sources?.[k];let u;
   try{u=new URL(p?.url)}catch{}
   const wiki=u?.hostname==='ja.wikipedia.org'||u?.hostname==='en.wikipedia.org';
   const wd=u?.hostname==='www.wikidata.org';
   const pinned=wiki&&(/^\d+$/.test(u.searchParams.get('oldid')||'')||/^\/wiki\/Special:PermanentLink\/\d+$/.test(u.pathname));
   const wikidataPinned=wd&&/^\/w\/index\.php$/.test(u.pathname)&&/^\d+$/.test(u.searchParams.get('oldid')||'')&&/^Q\d+$/.test(p?.entity||'');
   if(u?.protocol!=='https:'||!(pinned||wikidataPinned)||p?.license!==(wiki?'CC-BY-SA-4.0':'CC0-1.0')||p?.review!=='approved'||p?.independentOfJBIS!==true||!p?.evidence?.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(p?.reviewedOn||''))fail('unapproved provenance: '+k);
  }
 }
 const byName=new Map(data.horses.filter(Boolean).map(h=>[h.name,h]));
 for(const h of data.horses.filter(Boolean)){
  const s=byName.get(h.sire),d=byName.get(h.dam);
  if(s&&s.sex==='F')errors.push(h.id+': sire is female');
  if(d&&d.sex!=='F')errors.push(h.id+': dam is not female');
 }
 return errors;
}
if(process.argv.includes('--self-test')){
 const source={url:'https://ja.wikipedia.org/w/index.php?oldid=1',license:'CC-BY-SA-4.0',review:'approved',independentOfJBIS:true,evidence:'synthetic test only',reviewedOn:'2026-12-04'};
 const row={id:'test',name:'テスト馬',sex:'M',birthYear:null,coat:null,sire:null,dam:null,sources:{name:source,sex:source}};
 const wrap=horses=>({schemaVersion:1,horses});
 assert.deepEqual(validate(wrap([row])),[]);
 assert(validate(wrap([{...row,sources:{}}])).length===2);
 assert(validate(wrap([row,row])).length>0);
 assert(validate(wrap([{...row,coat:'鹿毛'}])).length>0);
 assert(validate(wrap([{...row,sire:row.name}])).length>0);
 assert(validate(wrap([{...row,sources:{...row.sources,name:{...source,url:'https://www.jbis.or.jp/'}}}])).length>0);
 assert(validate(wrap([{...row,sources:{...row.sources,name:{...source,independentOfJBIS:false}}}])).length>0);
 console.log('7 synthetic validation tests passed');
}else{
 const data=JSON.parse(readFileSync(process.argv[2]||'data/horses.json','utf8'));
 const errors=validate(data);if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
 else if(!data.horses.length){console.error('No approved horses: publication blocked');process.exitCode=1}
 else console.log('Validated records: '+data.horses.length);
}
