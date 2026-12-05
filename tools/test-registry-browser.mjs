import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve(new URL("..",import.meta.url).pathname);
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep))throw Error("invalid path");res.setHeader("Content-Type",({".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"})[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser,n=0;const check=(v,label)=>{assert.ok(v,label);n++;console.log("PASS "+label);};
try{
 const file=resolve(process.argv[2]),bytes=await readFile(file),source=JSON.parse(bytes),firstM=source.horses.find(h=>h.sex==="M"),firstF=source.horses.find(h=>h.sex==="F");
 const dir=resolve(root,"registry-browser-report");await mkdir(dir,{recursive:true});
 browser=await chromium.launch({headless:true});
 for(const [name,viewport] of [["desktop",{width:1366,height:768}],["mobile",{width:390,height:844}]]){
 const page=await browser.newPage({viewport,isMobile:name==="mobile",hasTouch:name==="mobile"}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+server.address().port+"/preview/registry-lab.html");
 await page.evaluate(()=>localStorage.setItem("dream-bloodline.rebuild.preview.v1","legacy-sentinel"));
 await page.locator("#registryFile").setInputFiles(file);
 await page.waitForFunction(()=>document.querySelector("#registryStatus").textContent.includes("3030件"));
 check(await page.locator("#registrySire option").count()===1839&&await page.locator("#registryDam option").count()===1183,name+" real registry select counts");
 await page.locator("#sireQuery").fill(firstM.name);await page.locator("#registrySire").selectOption(firstM.id);
 await page.locator("#damQuery").fill(firstF.name);await page.locator("#registryDam").selectOption(firstF.id);
 check(await page.locator("#sireFacts details").count()===1&&await page.locator("#damFacts details").count()===1,name+" source panels");
 await page.locator("#sireFacts details summary").click();
 check(await page.locator("#sireFacts a").count()>0,name+" source links");
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+" no horizontal overflow");
 await page.screenshot({path:resolve(dir,name+"-registry.png"),fullPage:true,animations:"disabled"});
 await page.locator("#registryRun").click();
 check(await page.locator("#registryResult").isVisible()&&await page.locator("#registryHistory tr").count()>0,name+" actual career result");
 const a=await page.locator("#registrySummary").textContent();await page.locator("#registryRun").click();check(await page.locator("#registrySummary").textContent()===a,name+" reproducible result");
 check(await page.evaluate(()=>localStorage.getItem("dream-bloodline.rebuild.preview.v1"))==="legacy-sentinel",name+" existing saves untouched");
 const bad=JSON.stringify({...source,publicationApproved:true});
 await page.locator("#registryFile").setInputFiles({name:"invalid.json",mimeType:"application/json",buffer:Buffer.from(bad)});
 await page.waitForFunction(()=>document.querySelector("#registryStatus").textContent==="読み込み失敗");
 check(await page.locator("#registryPair").isHidden()&&await page.locator("#registryResult").isHidden(),name+" reject invalid import and clear old result");
 check(errors.length===0,name+" no JS errors");
 await page.close();
 }
 console.log("Registry browser checks passed: "+n);
}finally{await browser?.close();await new Promise(r=>server.close(r));}
