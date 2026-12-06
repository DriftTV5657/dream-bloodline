import assert from "node:assert/strict";
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {pathToFileURL} from "node:url";
const root=resolve(process.argv[2]);
const {LOCAL,LOCAL_REGIONS,CENTRAL,G1,REAL_NAMES,jockeyAssignments,castCareer,virtualJockeyName,riderRegion}=await import(pathToFileURL(root+"/preview/jockey-casting.mjs").href);
assert.equal(LOCAL.length,58);assert.equal(new Set(LOCAL).size,58);assert.equal(REAL_NAMES.length,74);
const venues=["門別","盛岡","水沢","浦和","船橋","大井","川崎","金沢","笠松","名古屋","園田","姫路","高知","佐賀","地方"];
let assignments=0,seen=new Set();
for(let seed=0;seed<1000;seed++){
 const history=venues.map((venue,i)=>({week:i*7,venue,registry:"NAR",grade:"G3"}));
 const cast=castCareer({history},seed).history;
 for(const r of cast){assert.ok(LOCAL_REGIONS[riderRegion(r,seed)].includes(r.displayJockey));assert.equal(virtualJockeyName(r,cast,seed),r.displayJockey);seen.add(r.displayJockey);assignments++;}
 const central=castCareer({history:[{week:1,registry:"JRA",venue:"大井",grade:"Jpn1"}]},seed).history[0];assert.ok(G1.includes(central.displayJockey));
 const old=virtualJockeyName(history[0],history,seed);assert.ok(["笹川翼","矢野貴之","本田正重","町田直希","御神本訓史"].includes(old));
}
assert.equal(seen.size,58);console.log(JSON.stringify({localRiders:LOCAL.length,allRiders:REAL_NAMES.length,regions:Object.keys(LOCAL_REGIONS).length,assignments,allLocalRidersReachable:seen.size,legacyCasting:"PASS"}));
const types={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".json":"application/json",".css":"text/css",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{const path=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));const p=path===root?resolve(root,"index.html"):path;if(!p.startsWith(root+sep))throw Error("path");res.setHeader("Content-Type",types[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const browser=await chromium.launch({headless:true});let count=0;
try{
 for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
 const context=await browser.newContext({viewport}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+server.address().port+"/");await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));
 const sire=await page.locator("#sire").inputValue(),dam=await page.locator("#dam").inputValue();
 const name="再配合検証一号";await page.locator("#name").fill(name);await page.locator("#run").click();await page.locator("#skip").click();assert.ok(await page.locator("#result").isVisible());
 const saves=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith("dream-bloodline.rebuild.review.v1.")).flatMap(k=>JSON.parse(localStorage.getItem(k)).collection.horses));
 const old=(await saves())[0];assert.ok(old);assert.equal(old.sireId,sire);assert.equal(old.damId,dam);
 await page.locator("#retry").click();assert.ok(await page.locator("#retryPanel").isVisible());assert.ok(await page.locator("#setup").isHidden());assert.notEqual(await page.locator("#retryName").inputValue(),name);
 await page.locator("#retrySameName").click();assert.equal(await page.locator("#retryName").inputValue(),name);
 await page.locator("#retryCancel").click();assert.ok(await page.locator("#result").isVisible());assert.ok(await page.locator("#retryPanel").isHidden());
 await page.locator("#retry").click();await page.locator("#retryName").fill("再配合検証二号");await page.locator("#retryRoute").selectOption("manual");await page.locator("#retryStart").click();assert.ok(await page.locator("#live").isVisible());await page.locator("#skip").click();
 if(await page.locator("#routePanel").isVisible()){await page.locator("#route").selectOption("local");await page.locator("#routeConfirm").click();await page.locator("#skip").click();}
 assert.ok(await page.locator("#result").isVisible());assert.equal(await page.locator("#error").textContent(),"");
 const horses=await saves();assert.equal(horses.length,2);assert.deepEqual(horses[0],old);assert.equal(horses[1].sireId,sire);assert.equal(horses[1].damId,dam);assert.notEqual(horses[1].seed,old.seed);assert.equal(horses[1].name,"再配合検証二号");
 assert.ok(horses.every(h=>h.history.every(r=>REAL_NAMES.includes(r.displayJockey))));
 await page.reload();await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));
 await page.locator("#collectionTop").click();assert.ok((await page.locator("#collectionStats").textContent()).includes("生産 2頭"));assert.deepEqual(await saves(),horses);assert.deepEqual(errors,[]);
 console.log("PASS retry + naming + route + unchanged first career + two saved siblings + reload",viewport);count++;await context.close();
 }
 console.log("Browser retry tests passed:",count);
}finally{await browser.close();await new Promise(r=>server.close(r));}
