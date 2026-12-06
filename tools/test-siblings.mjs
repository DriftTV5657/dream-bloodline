import assert from "node:assert/strict";
import {resolve,sep,extname} from "node:path";
import {pathToFileURL} from "node:url";
import {readFile} from "node:fs/promises";
import {createServer} from "node:http";
import {chromium} from "playwright";
const root=resolve(process.argv[2]);
const {findSiblings}=await import(pathToFileURL(root+"/preview/siblings.mjs"));
const rows=[["a","s","d"],["b","x","d"],["c","s","y"],["e",null,"d"],["f","s",null],["g",null,null]].map(([id,sireId,damId])=>({id,name:id,sireId,damId}));
assert.deepEqual(Object.values(findSiblings(rows,"s","d")).map(g=>g.map(h=>h.id)),[["a"],["b"],["c"],["e"],["f"]]);
const reg=JSON.parse(await readFile(root+"/preview/alpha-registry.json","utf8")).horses;
const records=reg.map(h=>({...h,sireId:h.parents.sire,damId:h.parents.dam}));
const pair=records.filter(h=>h.sireId&&h.damId).map(h=>({s:h.sireId,d:h.damId})).find(({s,d})=>{const g=findSiblings(records,s,d);return g.full.length&&g.half.length&&g.paternal.length>8;});
assert.ok(pair,"no test pairing found");const expected=findSiblings(records,pair.s,pair.d);
const types={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".json":"application/json",".css":"text/css; charset=utf-8",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{const path=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));const p=path===root?resolve(root,"index.html"):path;if(!p.startsWith(root+sep))throw Error("path");res.setHeader("Content-Type",types[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const browser=await chromium.launch({headless:true});
try{for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
 const page=await browser.newPage({viewport}),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto("http://127.0.0.1:"+server.address().port+"/");await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));
 await page.locator("#sire").selectOption(pair.s);await page.locator("#dam").selectOption(pair.d);
 assert.deepEqual(await page.locator(".sibling-counts b").allTextContents(),[expected.full,expected.half,expected.paternal].map(g=>g.length+"頭"));
 const paternal=page.locator(".sibling-group").nth(2);await paternal.locator("summary").click();await paternal.locator("button").click();assert.equal(await paternal.locator(".sibling-row").count(),Math.min(expected.paternal.length,38));
 assert.equal(await page.locator("#pairCompatibilityBody .pair-apt-cell").count(),8);
 await page.locator("#name").fill("兄弟表示試験");await page.locator("#run").click();await page.locator("#skip").click();assert.ok(await page.locator("#result").isVisible());await page.locator("#back").click();assert.match(await page.locator("#siblingCount").textContent(),/1頭/);assert.deepEqual(errors,[]);
 await page.close();console.log("PASS sibling groups, expansion, saved sibling, and pairing table",viewport);
}}finally{await browser.close();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({registry:reg.length,pair,counts:Object.fromEntries(Object.entries(expected).map(([k,v])=>[k,v.length]))}));
