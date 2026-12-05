import assert from "node:assert/strict";
import {chromium,firefox,webkit} from "playwright";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {openReviewRegistry} from "../preview/registry-bridge.mjs";
import {createRun} from "../preview/model.mjs";
import {SAVE_KEY} from "../preview/save.mjs";
const root=fileURLToPath(new URL("..",import.meta.url)),file=resolve(process.argv[2]),raw=await readFile(file,"utf8"),registry=openReviewRegistry(JSON.parse(raw));
const sire=registry.search("M")[0],dam=registry.search("F")[0];let seed=1;
while(seed<100&&!createRun(registry.lookup(sire.id),registry.lookup(dam.id),{seed,name:"最終検証馬",lookup:registry.lookup}).career.starts)seed++;
assert.ok(seed<100);
const mime={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(resolve(root)+sep))throw Error("invalid path");res.setHeader("Content-Type",mime[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let n=0;const check=(v,label)=>{assert.ok(v,label);n++;console.log("PASS "+label);};
try{
 const choices={chromium,firefox,webkit},which=process.argv[3]??"chromium",engine=choices[which];assert.ok(engine);
 const browser=await engine.launch({headless:true});
 try{
 for(const [mode,viewport] of [["desktop",{width:1366,height:768}],["phone",{width:390,height:844}]]){
 const tag=which+" "+mode,context=await browser.newContext({viewport,hasTouch:mode==="phone",...(which!=="firefox"?{isMobile:mode==="phone"}:{})});
 const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(({seed,key})=>{let n=seed;const original=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=n++;return a;}return original(a);};localStorage.setItem(key,"preserve-original");},{seed,key:SAVE_KEY});
 const url="http://127.0.0.1:"+server.address().port+"/preview/index.html";
 await page.goto(url);await page.waitForFunction(()=>document.querySelector("#assetStatus").textContent.includes("5/5 原画一致"));
 const upload=async()=>{if(!await page.locator("#reviewFile").isVisible())await page.locator("#setup details:first-of-type summary").click();await page.locator("#reviewFile").setInputFiles(file);await page.waitForFunction(count=>document.querySelector("#reviewStatus").textContent.includes(count+"頭"),registry.count);};
 await upload();check(await page.locator("#sire option").count()===registry.counts.M&&await page.locator("#dam option").count()===registry.counts.F,tag+" full registry loaded "+registry.count);
 await page.locator("#recommend").click();await page.locator("#random").click();
 await page.locator("#sireSearch").fill(sire.name);await page.locator("#sire").selectOption(sire.id);
 await page.locator("#damSearch").fill(dam.name);await page.locator("#dam").selectOption(dam.id);
 check(await page.locator("#sire").inputValue()===sire.id&&await page.locator("#dam").inputValue()===dam.id,tag+" search and selection");
 check((await page.locator("#pairCompatibilityBody").textContent()).includes("総合相性")&&(await page.locator("#pairCompatibilityBody").textContent()).includes("インブリード"),tag+" pairing diagnostics");
 check(await page.locator("#sireCoat").textContent()!==""&&await page.locator("#damCoat").textContent()!=="",tag+" coat labels");
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tag+" setup fits");
 await page.locator("#setup-voiceOn").evaluate(e=>{e.checked=false;e.dispatchEvent(new Event("change"));});
 await page.locator("#name").fill("最終検証馬");await page.locator("#run").click();check(await page.locator("#live").isVisible(),tag+" live stage");
 await page.locator("#skip").click();check(await page.locator("#result").isVisible()&&await page.locator("#error").textContent()==="",tag+" result saved");
 check(await page.locator("#results tr").count()>0,tag+" career history");
 check(await page.locator("#results tr").evaluateAll(rows=>rows.every(r=>r.cells.length===7&&r.cells[6].textContent&&!/fictional|架空騎手/.test(r.cells[6].textContent))),tag+" real jockey result rows");
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tag+" result fits");
 await page.locator("#breedResult").click();check(await page.locator("#breedResult").isDisabled(),tag+" breeding registered");
 await page.locator("#favoriteResult").click();await page.reload();await upload();
 await page.locator("#collectionTop").click();await page.locator('[data-collection="breeding"]').click();check(await page.locator(".horse-card").count()===1,tag+" reload breeding");
 await page.locator('[data-collection="favorites"]').click();check(await page.locator(".horse-card").count()===1,tag+" reload favorite");
 check(await page.evaluate(key=>localStorage.getItem(key)==="preserve-original",SAVE_KEY),tag+" original save preserved");
 check(errors.length===0,tag+" no uncaught JS errors "+errors.join(";"));await context.close();
 }
 }finally{await browser.close();}
 console.log("Final cross-browser checks passed: "+n);
}finally{await new Promise(r=>server.close(r));}
