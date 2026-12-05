import { chromium } from "playwright";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {FIXTURES,createRun,isMajor} from "../preview/model.mjs";
import {SAVE_KEY} from "../preview/save.mjs";
const root=resolve(new URL("..",import.meta.url).pathname);
const types={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);const p=resolve(root,"."+pathname+(pathname.endsWith("/")?"index.html":""));if(!p.startsWith(root+sep))throw Error("invalid path");res.setHeader("Content-Type",types[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port+"/preview/";
let browser,passed=0;const check=(value,label)=>{assert.ok(value,label);passed++;console.log("PASS "+label);};
const dir=resolve(root,"browser-report");await mkdir(dir,{recursive:true});
try{
 browser=await chromium.launch({headless:true,args:["--autoplay-policy=no-user-gesture-required"]});
 let seed=1,expected;for(;seed<300;seed++){expected=createRun(FIXTURES[0],FIXTURES[4],{seed,name:"実機検証馬"});if(expected.career.history.some(r=>isMajor(r)&&r.finish===1&&["G1","Jpn1"].includes(r.grade)))break;}
 check(seed<300,"deterministic top-grade winner");
 for(const [name,viewport] of [["desktop",{width:1366,height:768}],["mobile",{width:390,height:844}]]){
 const context=await browser.newContext({viewport,isMobile:name==="mobile",hasTouch:name==="mobile",acceptDownloads:true});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(({seed,key})=>{let n=seed;const original=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=n++;return a;}return original(a);};localStorage.setItem("legacy-test","unchanged");},{seed,key:SAVE_KEY});
 await page.clock.install();await page.goto(base);await page.waitForFunction(()=>document.querySelector("#assetStatus").textContent.includes("5/5 原画一致"));
 check(await page.locator("#sirePortrait image").count()===1&&await page.locator("#damPortrait image").count()===1,name+" real image decode and display");
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+" setup fits viewport");
 await page.screenshot({path:resolve(dir,name+"-setup.png"),fullPage:true});
 await page.locator("#name").fill("実機検証馬");await page.locator("#routeMode").selectOption(name==="mobile"?"manual":"auto");
 await page.locator("#run").click();check(await page.locator("#stage").evaluate(el=>el.classList.contains("birth")),name+" birth intro");check(await page.locator("#birthReport dd").count()===5,name+" birth diagnosis");check(await page.locator("#stage").evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1;}),name+" initial stage visible");await page.locator("#voiceOn").evaluate(el=>{el.checked=false;el.dispatchEvent(new Event("change"));});
 await page.locator("#pause").click();check((await page.locator("#stage").getAttribute("class")).includes("motion-paused"),name+" pause");
 await page.locator("#pause").click();
 if(name==="desktop"){
 const seenPrep=new Set();let debutDetail="";
 // Real browser clock accelerated only during automated verification.
 for(let i=0;i<1200;i++){
  if(await page.locator("#result").isVisible())break;
  const tag=await page.locator("#stageTag").textContent();if(["GROWING UP","STABLE","TRAINING","POTENTIAL CHECK","DEBUT DAY"].includes(tag)){seenPrep.add(tag);if(tag==="TRAINING"&&!seenPrep.has("training-shot")){await page.locator("#stage").screenshot({path:resolve(dir,name+"-training.png"),animations:"disabled"});seenPrep.add("training-shot");}if(tag==="DEBUT DAY")debutDetail=await page.locator("#stageDetail").textContent();}
  if(await page.locator("#push").isVisible())await page.locator("#push").click();
  if(await page.locator("#stage").evaluate(el=>el.classList.contains("logo-reveal"))){await page.clock.runFor(450);const rect=await page.locator("#stage").evaluate(el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height,viewport:innerHeight};});check(rect.top>=-1&&rect.bottom<=rect.viewport+1,name+" complete victory stage visible "+JSON.stringify(rect));await page.locator("#stage").screenshot({path:resolve(dir,name+"-victory.png"),animations:"disabled"});break;}
  await page.clock.runFor(500);
 }
 // Ensure the victory is reachable independently of the frame screenshot.
 check(await page.locator("#stage").evaluate(el=>el.classList.contains("logo-reveal")),name+" G1 logo reached");check(["GROWING UP","STABLE","TRAINING","POTENTIAL CHECK","DEBUT DAY"].every(x=>seenPrep.has(x)),name+" ordered preparation and debut scenes reached");check(debutDetail.includes(expected.career.history[0].age+"歳 "+expected.career.history[0].month+"月")&&debutDetail.includes(expected.career.history[0].distance+"m"),name+" actual first race metadata");
 }else{
 await page.locator("#skip").click();check(await page.locator("#routePanel").isVisible(),name+" manual route checkpoint");
 await page.locator("#route").selectOption("mile");await page.locator("#routeConfirm").click();
 }
 for(let i=0;i<3;i++)await page.locator("#speed").click();
 check((await page.locator("#speed").textContent()).includes("×8"),name+" 8x");
 await page.locator("#skip").click();check(await page.locator("#result").isVisible(),name+" retirement");check(await page.locator("#result h2").evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}),name+" result heading visible");
 check((await page.locator("#error").textContent())==="",name+" no save error");
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),SAVE_KEY);
 check(saved.collection.horses.length===1,name+" persisted career");
 if(name==="desktop")assert.deepEqual(saved.collection.horses[0].history,expected.career.history);
 check(await page.locator("#results tr").count()===saved.collection.horses[0].history.length,name+" complete results");await page.locator("#lifeDetails summary").click();check(await page.locator("#lifeReport li").count()>0&& (await page.locator("#lifeReport").textContent()).includes("お疲れさま"),name+" life report and farewell");await page.locator("#lifeDetails summary").click();
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+" results fits viewport");
 await page.screenshot({path:resolve(dir,name+"-result.png"),fullPage:true});
 const download=page.waitForEvent("download");await page.locator("#png").click();const image=await download;check(image.suggestedFilename().endsWith(".png"),name+" PNG download");
 await page.locator("#favoriteResult").click();await page.locator("#breedResult").click();await page.locator("#collectionResult").click();
 await page.locator('[data-collection="leading"]').click();check(await page.locator(".leading-grid").count()===1,name+" leading");
 await page.locator('[data-collection="breeding"]').click();check(await page.locator(".horse-card").count()===1,name+" breeding");
 await page.locator("#collectionClose").click();await page.reload();
 await page.waitForFunction(()=>document.querySelector("#assetStatus").textContent.includes("5/5 原画一致"));
 await page.locator("#collectionTop").click();check((await page.locator("#collectionStats").textContent()).includes("生産 1頭"),name+" reload persistence");
 check(await page.evaluate(()=>localStorage.getItem("legacy-test"))==="unchanged",name+" legacy untouched");
 check(errors.length===0,name+" no uncaught JS error: "+errors.join(";"));
 await context.close();
 }
 console.log("Browser checks passed: "+passed);
}finally{await browser?.close();await new Promise(r=>server.close(r));}
