import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {openReviewRegistry,fictionalProfile,sourceDetails,PROFILE_VERSION} from "../preview/registry-bridge.mjs";
import {createRun,chooseRunRoute} from "../preview/model.mjs";
const row=(id,sex,year,sire=null,dam=null)=>({id,name:id,sex,birthYear:year,parents:{sire,dam},provenance:"wikidata_cc0",publicationApproved:false,source:{url:"https://www.wikidata.org/wiki/Q1",revisionUrl:"https://www.wikidata.org/w/index.php?oldid=1"}});
const dataset=horses=>({schemaVersion:1,status:"review_only_not_for_publication",publicationApproved:false,horses});
const raw=dataset([row("ancestor","M",1980),row("sire","M",2000,"ancestor"),row("dam","F",2001,"ancestor"),row("gelding","G",2002)]);
let n=0;const check=(x,msg)=>{assert.ok(x,msg);n++;};const reject=(fn)=>{assert.throws(fn);n++;};
const reg=openReviewRegistry(raw),p=reg.pairing("sire","dam");
check(reg.count===4&&reg.counts.G===1,"counts");
check(p.crosses[0].name==="ancestor"&&p.crosses[0].sireGenerations[0]===2&&p.crosses[0].damGenerations[0]===2,"common ancestor");
check(p.incomplete&&p.riskPercent===null,"unknown pedigree not risk estimate");
check(reg.lookup("sire").sireId==="ancestor","ancestry bridge");
check(reg.search("M","SIRE").length===1&&reg.search("F","sire").length===0,"sex search");
check(JSON.stringify(fictionalProfile("sire"))===JSON.stringify(fictionalProfile("sire")),"repeatable profile");
check(reg.lookup("sire").profileVersion===PROFILE_VERSION,"profile version");
check(sourceDetails(reg.facts("sire")).length===2,"source links");
const hostile={source:{url:"javascript:alert(1)",revisionUrl:"https://www.wikidata.org.evil.test/a",referenceHint:"https://evil.test"}};
check(sourceDetails(hostile).length===0,"untrusted source URLs blocked");
const changed=reg.facts("sire");changed.parents.sire=null;check(reg.facts("sire").parents.sire==="ancestor","registry immutable");
reject(()=>reg.pairing("gelding","dam"));reject(()=>openReviewRegistry({...raw,publicationApproved:true}));reject(()=>openReviewRegistry({...raw,status:"approved"}));
reject(()=>openReviewRegistry(dataset([...raw.horses,raw.horses[0]])));
reject(()=>openReviewRegistry(dataset([row("s","M",2000,"missing")])));
reject(()=>openReviewRegistry(dataset([row("s","M",2000,"d"),row("d","F",1990)])));
reject(()=>openReviewRegistry(dataset([row("s","M",2000,"p"),row("p","M",2001)])));
reject(()=>openReviewRegistry(dataset([row("s","M",null,"p"),row("p","M",null,"s")])));
reject(()=>openReviewRegistry(dataset([{...row("x","M",2000),publicationApproved:true}])));
const options={seed:123,name:"試験産駒",lookup:reg.lookup};
const a=createRun(p.sire,p.dam,options),b=createRun(p.sire,p.dam,options);
check(JSON.stringify(a)===JSON.stringify(b),"same seed reproduces career");
check(a.career.retired&&a.career.history.length===a.career.starts,"retirement");
check(chooseRunRoute(a,"mile").career.history.filter(r=>r.age===2).length===a.career.history.filter(r=>r.age===2).length,"route");
if(process.argv[2]){
 const source=JSON.parse(await readFile(process.argv[2],"utf8")),before=JSON.stringify(source),actual=openReviewRegistry(source);
 check(actual.count===3030,"pinned 3030 review records");
 const males=actual.search("M"),females=actual.search("F");
 check(males.length+females.length+actual.counts.G===3030,"all records accounted for");
 for(let i=0;i<100;i++){
  const pair=actual.pairing(males[i*17%males.length].id,females[i*13%females.length].id);
  const run=createRun(pair.sire,pair.dam,{seed:i+1,name:"検証"+i,lookup:actual.lookup});
  check(run.career.retired&&run.career.starts===run.career.history.length,"real registry career "+i);
  check(pair.riskPercent===null&&run.foal.traits&&run.foal.sireId===pair.sire.id,"real registry profile "+i);
 }
 check(JSON.stringify(source)===before,"source snapshot unchanged");
 console.log(JSON.stringify({reviewRecords:actual.count,sexCounts:actual.counts,careerTrials:100,publicationApproved:actual.publicationApproved,profileVersion:actual.profileVersion}));
}
console.log("Registry bridge checks passed: "+n);
