import assert from "node:assert/strict";
import {resolve,sep,extname} from "node:path";
import {pathToFileURL} from "node:url";
import {readFile} from "node:fs/promises";
import {createServer} from "node:http";
import {chromium} from "playwright";
const root=resolve(process.argv[2]),imp=p=>import(pathToFileURL(resolve(root,p)).href);
const {recommendRoute,chooseRoute}=await imp("engine/rotation.mjs"),{eligibility}=await imp("engine/race-eligibility.mjs");
const {simulateCareer}=await imp("engine/career.mjs"),{breed}=await imp("engine/genetics.mjs");
const {FIXTURES,createRun,chooseRunRoute}=await imp("preview/model.mjs");
const {seriesCalendar}=await imp("engine/series.mjs"),{exchangeCalendar}=await imp("engine/local.mjs"),{trialCalendar}=await imp("engine/trials.mjs"),{namedRaceCalendar}=await imp("engine/real-race-calendar.mjs"),{internationalCalendar,japanRoadCalendar}=await imp("engine/international.mjs");
for(const age of [3,4,6]){
 const base={age,registry:"JRA",observed:{turf:90,dirt:40,distance:2000}};
 assert.equal(recommendRoute({...base,sex:"F"},age),"filly");assert.equal(recommendRoute({...base,sex:"M"},age),age===3?"classic":"older");
 for(const sex of ["M","F"]){assert.equal(recommendRoute({...base,sex,observed:{turf:90,dirt:40,distance:1200}},age),"sprint");assert.equal(recommendRoute({...base,sex,observed:{turf:40,dirt:90,distance:1900}},age),age===3?"dirtClassic":"dirt");}
}
assert.throws(()=>chooseRoute({sex:"M"},"filly",{age:2,month:12}));
assert.equal(chooseRoute({sex:"F"},"classic",{age:2,month:12}).routeDecision.route,"classic");
const races=new Map();
for(let age=2;age<=9;age++)for(const registry of ["JRA","NAR"])for(const r of [...seriesCalendar(age,registry),...exchangeCalendar(age,registry),...trialCalendar(age,registry),...namedRaceCalendar(age,registry),...internationalCalendar(age,registry),...japanRoadCalendar(age,registry)]){
 races.set(r.id,r);
 if(r.sex)assert.equal(eligibility({sex:r.sex==="F"?"M":"F",age,registry,qualifyingEarnings:100},r).eligible,false);
}
const s=FIXTURES[0],d=FIXTURES[4],totals={M:{careers:0,starts:0,fillyStarts:0},F:{careers:0,starts:0,fillyStarts:0}};
for(let seed=1;seed<=96;seed++)for(const sex of ["M","F"]){
 const foal={...breed(s,d,{seed}),id:"sex-test-"+seed+"-"+sex,sex};
 const career=simulateCareer(foal);totals[sex].careers++;
 for(const r of career.history){const fixture=races.get(r.raceId);assert.ok(!fixture?.sex||fixture.sex===sex,JSON.stringify({sex,r,fixture}));assert.ok(sex==="F"||r.campaignRoute!=="filly");totals[sex].starts++;if(r.campaignRoute==="filly")totals[sex].fillyStarts++;}
}
assert.ok(totals.F.fillyStarts>0);assert.equal(totals.M.fillyStarts,0);
for(let seed=1;seed<=16;seed++){
 const run=createRun(s,d,{seed,name:"路線試験"});
 const next=chooseRunRoute(run,run.foal.sex==="F"?"filly":"classic");
 assert.deepEqual(run.career.history.filter(r=>r.age===2),next.career.history.filter(r=>r.age===2));
}
console.log(JSON.stringify({totals,manualRoutes:16,sexEligibility:"PASS"}));
const types={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".json":"application/json",".css":"text/css; charset=utf-8",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{const path=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));const p=path===root?resolve(root,"index.html"):path;if(!p.startsWith(root+sep))throw Error("path");res.setHeader("Content-Type",types[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const browser=await chromium.launch({headless:true});
try{for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
 const page=await browser.newPage({viewport}),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto("http://127.0.0.1:"+server.address().port+"/");await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));
 assert.match(await page.locator(".parent-male .sex-label").textContent(),/牡馬/);assert.match(await page.locator(".parent-female .sex-label").textContent(),/牝馬/);
 assert.equal(await page.locator(".pair-apt-cell").count(),8);
 await page.locator("#routeMode").selectOption("manual");await page.locator("#name").fill("性別表示検証");await page.locator("#run").click();
 const sex=await page.locator("#liveSex").textContent();assert.match(sex,/牡馬|牝馬/);await page.locator("#skip").click();
 if(await page.locator("#routePanel").isVisible()){const female=sex.includes("牝馬");assert.equal(await page.locator('#route option[value="filly"]').count(),female?1:0);await page.locator("#route").selectOption(female?"filly":"classic");await page.locator("#routeConfirm").click();assert.match(await page.locator("#liveRoute").textContent(),female?/牝馬路線/:/クラシック/);await page.locator("#skip").click();}
 assert.ok(await page.locator("#result").isVisible());assert.equal(await page.locator("#resultSex").textContent(),sex);assert.equal(await page.locator("#error").textContent(),"");
 await page.reload();await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));await page.locator("#collectionTop").click();assert.ok((await page.locator("#collectionStats").textContent()).includes("生産 1頭"));assert.equal(await page.locator(".horse-card .sex-label").first().textContent(),sex);assert.deepEqual(errors,[]);
 console.log("PASS sex labels, manual route, legacy pairing report and saved horse",viewport);await page.close();
}}finally{await browser.close();await new Promise(r=>server.close(r));}
