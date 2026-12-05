import {careerEventFrame,raceLifeFrames,trainerComment,maturityMilestone,retirementNote} from "../preview/life-story.mjs";
import {preparationFrames,debutFrames} from "../preview/preparation.mjs";
import {sceneMarkup} from "../preview/scenes.mjs";
import {birthDiagnosis,birthFrames} from "../preview/birth.mjs";
import {GOALS,gameCompatibility,recommendPartners,randomPair} from "../preview/registry-match.mjs";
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
for(const goal of Object.keys(GOALS)){
 const m=gameCompatibility(p.sire,p.dam,goal);check(m.score>=0&&m.score<=100&&m.origin==="fictional_game_balance","game score bounds "+goal);
 check(m.distance===Math.round((p.sire.optimalDistance+p.dam.optimalDistance)/200)*100,"distance hint");
 check(recommendPartners(reg,"sire","sire",{goal}).rows[0].id==="dam","fixed sire");
 check(recommendPartners(reg,"dam","dam",{goal}).rows.every(r=>reg.lookup(r.id).sex==="M"),"fixed dam");
}
check(randomPair(reg,()=>0).dam==="dam","random excludes gelding");
reject(()=>recommendPartners(reg,"sire","gelding"));reject(()=>gameCompatibility(p.sire,p.dam,"invalid"));
const tree=reg.pedigree("sire","dam");check(tree.levels.map(l=>l.length).join(",")==="2,4,8,16,32","five generation slots");check(tree.known===4&&tree.possible===62&&!tree.complete,"exact unknown count");check(tree.common.length===1&&tree.common[0]==="ancestor","shared ancestor highlight");check(tree.levels.flat().filter(x=>x.id===null).length===58,"unknown slots preserved");
check(reg.searchPage("M",{limit:1}).total===2&&reg.searchPage("M",{limit:1,page:99}).page===1,"page bounds");check(reg.searchPage("M",{query:"no result"}).total===0,"empty search");check(reg.searchPage("M",{filter:"manual_unverified"}).total===0,"source filter");
const multilingual=openReviewRegistry(dataset([{...row("name","M",2000),name:"テスト・ホース",labels:{en:"Test Horse"}}]));check(multilingual.search("M","てすとほーす").length===1&&multilingual.search("M","test horse").length===1,"kana and English normalization");
const sourceAlias=openReviewRegistry(dataset([{...row("alias","M",2000),name:"別名",source:{labels:{en:"Original English Name",ja:"オリジナル"}}}]));check(sourceAlias.search("M","original english name").length===1&&sourceAlias.search("M","おりじなる").length===1,"actual Wikidata source labels searchable");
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
const original=JSON.stringify(a),diagnosis=birthDiagnosis(a.foal),birth=birthFrames(a);
check(birth.some(f=>f.tag==="NEW LIFE")&&birth.some(f=>f.tag==="FIRST STEPS"),"birth frames");
check(diagnosis.traits.length===5&&diagnosis.distance===a.foal.optimalDistance,"qualitative diagnosis");
check(JSON.stringify(birth)===JSON.stringify(birthFrames({...a,career:null})),"no career spoilers");
check(JSON.stringify(a)===original,"birth does not change run");
for(const opts of [{speed:8},{enabled:false},{mode:"simple"}])check(birthFrames(a,opts).length===0,"birth skip option");
check(birthFrames({...a,foal:{...a.foal,mutation:"exceptional"}}).some(f=>f.tag==="A RARE BEGINNING"),"rare reveal");
check(!birthFrames({...a,foal:{...a.foal,mutation:"none"}}).some(f=>f.tag==="A RARE BEGINNING"),"ordinary birth");
check(!birthFrames({...a,foal:{...a.foal,mutation:"exceptional"}},{mode:"standard"}).some(f=>f.tag==="A RARE BEGINNING"),"standard mode");
const prep=preparationFrames(a.foal);check(prep.map(f=>f.tag).join(",")==="GROWING UP,STABLE,TRAINING,POTENTIAL CHECK","pre-debut sequence");
check(prep.reduce((t,f)=>t+f.ms,0)===3700,"short duration");
for(const opts of [{speed:8},{enabled:false},{mode:"simple"}])check(preparationFrames(a.foal,opts).length===0&&debutFrames(a.career.history[0],opts).length===0,"skip preparation");
check(preparationFrames(a.foal,{mode:"standard"}).length===2,"compact broadcast mode");
check(debutFrames(null).length===0,"never invent a debut");
const example={grade:"MAIDEN",age:3,month:9,registry:"NAR",surface:"dirt",distance:1600};
check(debutFrames(example)[0].title==="初出走"&&debutFrames(example)[0].detail.includes("地方"),"first start is not always debut grade");
check(debutFrames({...example,grade:"DEBUT"})[0].title==="新馬戦デビュー","debut grade");
for(const art of ["pasture","stable","training"])for(let i=0;i<5;i++){const svg=sceneMarkup(art,{appearance:i,available:new Set([0,1,2,3,4])});check(svg.includes("<image")&&svg.includes('preserveAspectRatio="xMidYMid meet"')&&!svg.includes("scale(-1"),"approved art "+art+" "+i);}
check(a.career.retired&&a.career.history.length===a.career.starts,"retirement");
const rr={week:30,grade:"DEBUT",finish:4,fieldSize:16,maturity:.8};
check(trainerComment(rr,[]).includes("初出走"),"debut note");
check(trainerComment({...rr,finish:1},[]).includes("初勝利"),"first win note");
check(trainerComment({...rr,finish:16},[{...rr,week:20}]).includes("厳しい"),"poor race note");
check(trainerComment(rr,[{...rr,week:60,finish:1}])===trainerComment(rr,[]),"no future spoilers");
check(maturityMilestone({...rr,maturity:.93},[])&&!maturityMilestone({...rr,maturity:.93},[{...rr,week:20,maturity:.95}]),"first maturity crossing only");
check(careerEventFrame({type:"spell-start",reason:"growth-wait",week:40,startWeek:40,endWeek:54},a.career).detail.includes("14週"),"recorded spell duration");
check(careerEventFrame({type:"spell-start",reason:"injury-recovery",week:40},a.career).tag==="REBUILD","injury recovery");
check(careerEventFrame({type:"spell-end",week:50},a.career).tag==="RETURN","return");
check(careerEventFrame({type:"injury",week:40,careerEnding:false,recoveryWeeks:8},a.career).detail.includes("8週"),"injury duration");
check(careerEventFrame({type:"retirement",week:a.career.retirementWeek},a.career).tag==="FAREWELL","farewell");
check(retirementNote({history:[],retirementReason:"injury"}).detail.includes("0戦0勝"),"winless/no-start farewell");
for(const opts of [{speed:8},{enabled:false},{mode:"simple"}])check(raceLifeFrames(rr,[],opts).length===0,"skip life frames");
check(chooseRunRoute(a,"mile").career.history.filter(r=>r.age===2).length===a.career.history.filter(r=>r.age===2).length,"route");
if(process.argv[2]){
 const source=JSON.parse(await readFile(process.argv[2],"utf8")),before=JSON.stringify(source),actual=openReviewRegistry(source);
 check(actual.count===3030,"pinned 3030 review records");
 const males=actual.search("M"),females=actual.search("F");
 check(males.length+females.length+actual.counts.G===3030,"all records accounted for");
 for(const [sex,expected] of [["M",males],["F",females]]){const seen=[];for(let page=0;page<Math.ceil(expected.length/50);page++)seen.push(...actual.searchPage(sex,{page}).rows.map(h=>h.id));check(JSON.stringify(seen)===JSON.stringify(expected.map(h=>h.id)),"all pages preserve identity "+sex);}

 for(const goal of Object.keys(GOALS))for(const [side,anchor,total] of [["sire",males[0].id,females.length],["dam",females[0].id,males.length]]){
 const result=recommendPartners(actual,side,anchor,{goal});
 check(result.total===total&&result.rows.length===10,"all eligible candidates "+goal+" "+side);
 check(result.rows.every((r,i)=>i===0||result.rows[i-1].score>=r.score),"rank order");
 check(result.rows.every(r=>r.known>=2&&r.known<=62&&r.commonCount>=0),"pedigree review metadata");
 const expected=actual.search(side==="sire"?"F":"M").map(h=>{const a=actual.lookup(anchor),b=actual.lookup(h.id);return {id:h.id,score:gameCompatibility(side==="sire"?a:b,side==="sire"?b:a,goal).score};}).sort((a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0)).slice(0,10);
 check(JSON.stringify(result.rows.map(r=>({id:r.id,score:r.score})))===JSON.stringify(expected),"exact top 10");
}
for(let i=0;i<100;i++){
  const pair=actual.pairing(males[i*17%males.length].id,females[i*13%females.length].id);
  const run=createRun(pair.sire,pair.dam,{seed:i+1,name:"検証"+i,lookup:actual.lookup});const beforeBirth=JSON.stringify(run);for(const e of run.career.events)careerEventFrame(e,run.career);for(const r of run.career.history)raceLifeFrames(r,run.career.history);check(JSON.stringify(run)===beforeBirth,"life story read-only "+i);check(run.career.history.filter(r=>maturityMilestone(r,run.career.history)).length<=1,"one maturity milestone "+i);birthFrames(run);preparationFrames(run.foal);const first=run.career.history[0],debut=debutFrames(first);check(JSON.stringify(run)===beforeBirth,"birth and training preserve career "+i);check(first?debut.length===1&&debut[0].detail.includes(first.age+"歳 "+first.month+"月")&&JSON.stringify(debut)===JSON.stringify(debutFrames({...first,finish:999,popularity:999}))&&debut[0].detail.includes(first.distance+"m"):debut.length===0,"first entry matches record and no outcome leak "+i);
  check(run.career.retired&&run.career.starts===run.career.history.length,"real registry career "+i);
  check(pair.riskPercent===null&&run.foal.traits&&run.foal.sireId===pair.sire.id,"real registry profile "+i);const t=actual.pedigree(pair.sire.id,pair.dam.id);check(t.levels.flat().length===62&&t.known+t.levels.flat().filter(x=>!x.id).length===62&&JSON.stringify([...t.common].sort())===JSON.stringify(pair.crosses.map(c=>c.id).sort()),"pedigree and engine agree "+i);
 }
 check(JSON.stringify(source)===before,"source snapshot unchanged");
 console.log(JSON.stringify({reviewRecords:actual.count,sexCounts:actual.counts,careerTrials:100,publicationApproved:actual.publicationApproved,profileVersion:actual.profileVersion}));
}
console.log("Registry bridge checks passed: "+n);
