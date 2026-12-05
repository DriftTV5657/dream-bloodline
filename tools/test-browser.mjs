import { chromium } from "playwright";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {FIXTURES,createRun,isMajor} from "../preview/model.mjs";
import {SAVE_KEY,emptySave,saveRun,breedRegister,pedigreeLookup,decodeSave,encodeSave} from "../preview/save.mjs";
import {legacyIndex} from "../preview/legacy.mjs";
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
 // Synthetic lineage records for deterministic logic checks; never added to player storage.
 const race=(eventId,finish,grade="G1")=>({eventId,grade,finish,raceName:null,week:40,age:2,month:10});
 const node=(id,sireId,damId,generation,history)=>({id,name:id,sireId,damId,generation,history,career:{wins:history.filter(x=>x.finish===1).length,g1Wins:history.filter(x=>x.finish===1&&x.grade==="G1").length}});
 const rootHorse=node("root","demo-s1","demo-d1",1,[race("classic-2",1),race("classic-1",2),race(null,1)]);
 const child=node("child","root","demo-d2",2,[race("classic-2",1),race("classic-1",1)]);
 const grandchild=node("grandchild","child","demo-d3",3,[race("classic-2",1)]);
 const other=node("other","demo-s2","demo-d4",1,[race("classic-2",1)]);
 const sample={collection:{horses:[rootHorse,child,grandchild,other]}},original=JSON.stringify(sample),idx=legacyIndex(sample);
 check(idx.pairs.length===2&&idx.pairs[0].common.length===1&&idx.pairs[0].inherited.length===1,"direct parent and child achievements");
 check(idx.longLegacy.length===1&&idx.longLegacy[0].ancestorId==="root","grandparent achievement");
 check(idx.album("root").descendants===2&&idx.album("root").children.length===1,"descendant count");
 check(idx.album("other").connections.length===0&&idx.album("missing")===null,"unrelated and missing records excluded");
 check(idx.generations.length===3&&idx.generations[0].count===2&&JSON.stringify(sample)===original,"read only generation summary");
 let real=saveRun(emptySave(),expected);real=breedRegister(real,expected.foal.id);
 const parent=real.collection.horses[0],sire=parent.sex==="M"?parent:FIXTURES[0],dam=parent.sex==="F"?parent:FIXTURES[4];
 const next=createRun(sire,dam,{seed:seed+100000,name:"継承試験馬",lookup:pedigreeLookup(real)});
 real=saveRun(real,next);const roundtrip=decodeSave(encodeSave(real));
 check(legacyIndex(roundtrip).album(parent.id).children[0].id===next.foal.id&&roundtrip.collection.horses[1].generation===2,"real multi-generation save roundtrip");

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
 await page.locator("#favoriteResult").click();await page.locator("#breedResult").click();await page.locator("#albumResult").click();
 check(await page.locator(".memorial-album").isVisible()&& (await page.locator(".memorial-album").textContent()).includes("初出走"),name+" retirement album");
 check(await page.locator(".memorial-album image").count()===1,name+" unchanged memorial portrait");
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+" album fits viewport");
 await page.screenshot({path:resolve(dir,name+"-album.png"),fullPage:true});
 await page.locator('[data-collection="legacy"]').click();check(await page.locator(".generation-row").count()===1,name+" first generation record");
 await page.locator('[data-collection="leading"]').click();check(await page.locator(".leading-grid").count()===1,name+" leading");
 await page.locator('[data-collection="breeding"]').click();check(await page.locator(".horse-card").count()===1,name+" breeding");
 await page.locator("#collectionClose").click();await page.reload();
 await page.waitForFunction(()=>document.querySelector("#assetStatus").textContent.includes("5/5 原画一致"));
 await page.locator("#collectionTop").click();check((await page.locator("#collectionStats").textContent()).includes("生産 1頭"),name+" reload persistence");
 check(await page.evaluate(()=>localStorage.getItem("legacy-test"))==="unchanged",name+" legacy untouched");
 check(errors.length===0,name+" no uncaught JS error: "+errors.join(";"));
 await context.close();
 }
 // Normal game review mode: synthetic data only, no restricted records in test fixture.
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
 const registry={schemaVersion:1,status:"review_only_not_for_publication",publicationApproved:false,horses:[["review-s","検証父", "M"],["review-d","検証母","F"]].map(([id,name,sex])=>({id,name,sex,birthYear:2000,parents:{sire:null,dam:null},provenance:"manual_unverified",publicationApproved:false}))};
 const raw=JSON.stringify(registry),upload=async(payload=raw)=>{await page.locator("#reviewFile").setInputFiles({name:"review.json",mimeType:"application/json",buffer:Buffer.from(payload)});await page.waitForFunction(()=>document.querySelector("#reviewStatus").textContent.includes("端末内専用セーブ"));};
 await page.goto(base);await page.waitForFunction(()=>document.querySelector("#assetStatus").textContent.includes("5/5 原画一致"));
 if(!await page.locator("#reviewFile").isVisible())await page.locator("#setup details:first-of-type summary").click();await upload();
 check(await page.locator("#sire").inputValue()==="review-s"&&await page.locator("#dam").inputValue()==="review-d","review normal game parent selection");
 await page.locator("#random").click();await page.locator("#recommend").click();
 await page.locator("#name").fill("レビュー初代");await page.locator("#run").click();await page.locator("#skip").click();
 check(await page.locator("#result").isVisible()&&await page.locator("#error").textContent()==="","review full career saved");
 check(await page.locator("#share").isDisabled()&&await page.locator("#png").isDisabled()&&await page.locator("#copy").isDisabled(),"review external sharing disabled");
 if(await page.locator("#results tr button").count()){await page.locator("#results tr button").first().click();check(await page.locator("#raceDetail").isVisible()&&(await page.locator("#raceDetailBody").textContent()).includes("走破タイム"),"race detail displayed");}
 await page.locator("#breedResult").click();
 const savedReview=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith("dream-bloodline.rebuild.review.v1.")).map(k=>JSON.parse(localStorage.getItem(k))));
 check(savedReview.length===1&&savedReview[0].collection.horses[0].status==="breeding","review breeding registration");
 const reviewParent=savedReview[0].collection.horses[0];
 await page.locator("#back").click();await page.locator(reviewParent.sex==="M"?"#sire":"#dam").selectOption(reviewParent.id);
 await page.locator("#name").fill("レビュー二代目");await page.locator("#run").click();await page.locator("#skip").click();
 check(await page.locator("#error").textContent()==="","review second-generation saved");
 await page.reload();if(!await page.locator("#reviewFile").isVisible())await page.locator("#setup details:first-of-type summary").click();await upload();
 await page.locator("#collectionTop").click();check((await page.locator("#collectionStats").textContent()).includes("生産 2頭"),"review reload restores two generations");
 check(await page.locator("#exportSave").isDisabled()&&await page.locator("#importSave").isDisabled(),"review backup isolation");
 await page.locator("#collectionClose").click();if(!await page.locator("#reviewExit").isVisible())await page.locator("#setup details:first-of-type summary").click();await page.locator("#reviewExit").click();
 check(await page.locator("#sire").inputValue()==="demo-s1","review exit restores demo selection");
 check(await page.evaluate(k=>localStorage.getItem(k)===null,SAVE_KEY),"review never writes demo save");
 await page.locator("#setup-audioReset").evaluate(el=>el.click());await page.locator("#setup-sfxVolume").evaluate(el=>{el.value=37;el.dispatchEvent(new Event("input"));});await page.reload();check(await page.locator("#setup-sfxVolume").inputValue()==="37"&&await page.locator("#sfxVolume").inputValue()==="37","audio preference restored and synchronized");
 await page.locator("#collectionTop").click();await page.locator("[data-collection=progress]").click();check((await page.locator("#collectionList").textContent()).includes("勝ち上がり率"),"collection progress visible");
 check(errors.length===0,"review no uncaught JS errors: "+errors.join(";"));await context.close();
 console.log("Browser checks passed: "+passed);
}finally{await browser?.close();await new Promise(r=>server.close(r));}
