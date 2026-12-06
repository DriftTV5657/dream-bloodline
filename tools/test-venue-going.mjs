import assert from "node:assert/strict";
import {resolve,sep,extname} from "node:path";
import {pathToFileURL} from "node:url";
import {readFile} from "node:fs/promises";
import {createServer} from "node:http";
import {chromium} from "playwright";
const root=resolve(process.argv[2]),imp=p=>import(pathToFileURL(resolve(root,p)).href);
const {raceConditions,venueCandidates,meetingVenues,GOING_LABELS}=await imp("engine/race-conditions.mjs");
const {simulateCareer,syntheticCalendar}=await imp("engine/career.mjs");
const {breed}=await imp("engine/genetics.mjs");
const {FIXTURES,createRun,chooseRunRoute}=await imp("preview/model.mjs");
const {seriesCalendar}=await imp("engine/series.mjs"),{exchangeCalendar}=await imp("engine/local.mjs"),{trialCalendar}=await imp("engine/trials.mjs"),{namedRaceCalendar}=await imp("engine/real-race-calendar.mjs"),{internationalCalendar,japanRoadCalendar}=await imp("engine/international.mjs");
const named=new Map();let fixtures=0,ordinary=0;
for(let age=2;age<=9;age++)for(const registry of ["JRA","NAR"]){
 for(const r of [...seriesCalendar(age,registry),...exchangeCalendar(age,registry),...trialCalendar(age,registry),...namedRaceCalendar(age,registry),...internationalCalendar(age,registry),...japanRoadCalendar(age,registry)]){
  assert.ok(r.venue&&r.venue!=="地方",JSON.stringify(r));named.set(r.id,r);assert.equal(raceConditions(r,registry,1).venue,r.venue);fixtures++;
 }
 for(const r of syntheticCalendar(age,registry)){assert.ok(venueCandidates(registry,r.month,r.surface,r.distance).includes(raceConditions(r,registry,23).venue));ordinary++;}
}
assert.ok(meetingVenues("JRA",8).includes("札幌"));assert.ok(!meetingVenues("JRA",8).includes("中山"));assert.ok(!meetingVenues("NAR",2).includes("門別"));
const sample={id:"sample",month:6,week:24,surface:"turf",distance:2000};const distribution={},venues=new Set();
for(let seed=0;seed<10000;seed++){const r=raceConditions(sample,"JRA",seed);distribution[r.going]=(distribution[r.going]??0)+1;venues.add(r.venue);assert.deepEqual(r,raceConditions(sample,"JRA",seed));}
assert.equal(Object.keys(distribution).length,4);assert.ok(venues.size>1);
let starts=0,local=0,namedStarts=0;const actual=new Set();
for(let seed=1;seed<=128;seed++){const i=seed%4,foal={...breed(FIXTURES[i],FIXTURES[i+4],{seed}),id:"venue-"+seed};const c=simulateCareer(foal,{route:seed%4===0?"local":"auto"});for(const r of c.history){assert.ok(r.venue&&r.venue!=="地方");assert.ok(GOING_LABELS[r.going]);actual.add(r.going);const fixture=named.get(r.raceId);if(fixture){assert.equal(r.venue,fixture.venue);assert.equal(r.month,fixture.month);namedStarts++;}else assert.ok(venueCandidates(r.registry,r.month,r.surface,r.distance).includes(r.venue));starts++;if(r.registry==="NAR")local++;}}
assert.ok(local>0&&namedStarts>0&&actual.size===4);
for(let seed=1;seed<=16;seed++){const run=createRun(FIXTURES[0],FIXTURES[4],{seed,name:"路線再検証"});const next=chooseRunRoute(run,run.foal.sex==="F"?"filly":"classic");assert.deepEqual(run.career.history.filter(r=>r.age===2),next.career.history.filter(r=>r.age===2));}
console.log(JSON.stringify({fixtures,ordinary,careers:128,starts,local,namedStarts,distribution,manualRoutes:16}));
const types={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".json":"application/json",".css":"text/css; charset=utf-8",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{const path=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));const p=path===root?resolve(root,"index.html"):path;if(!p.startsWith(root+sep))throw Error("path");res.setHeader("Content-Type",types[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const browser=await chromium.launch({headless:true});
try{for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
 const page=await browser.newPage({viewport}),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto("http://127.0.0.1:"+server.address().port+"/");await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));
 await page.locator("#name").fill("開催場試験");await page.locator("#run").click();await page.locator("#skip").click();assert.ok(await page.locator("#result").isVisible());assert.equal(await page.locator("#error").textContent(),"");
 await page.locator("#results tr button").first().click();const details=await page.locator("#raceDetailBody").textContent();assert.match(details,/馬場状態(良|稍重|重|不良)/);assert.ok(!details.includes("記録なし（旧版）"));assert.ok(!details.includes("競馬場未設定"));
 await page.reload();await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));await page.locator("#collectionTop").click();assert.ok((await page.locator("#collectionStats").textContent()).includes("生産 1頭"));assert.deepEqual(errors,[]);await page.close();console.log("PASS race detail and save restore",viewport);
}}finally{await browser.close();await new Promise(r=>server.close(r));}
