import assert from "node:assert/strict";
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const root=resolve(process.argv[2]??"alpha-site");
const types={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".json":"application/json",".css":"text/css",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{const path=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));const p=path===root?resolve(root,"index.html"):path;if(!p.startsWith(root+sep))throw Error("path");res.setHeader("Content-Type",types[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+server.address().port+"/");
 await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));
 assert.equal(await page.locator("#sire option").count(),1839);assert.equal(await page.locator("#dam option").count(),1183);
 assert.ok((await page.locator("#reviewStatus").textContent()).includes((process.env.EXPECT_COATS??"469")+"頭"));
 await page.locator("#recommend").click();await page.locator("#random").click();
 assert.ok((await page.locator("#pairCompatibilityBody").textContent()).includes("総合相性"));
 await page.locator("#name").fill("α公開試験馬");await page.locator("#run").click();await page.locator("#skip").click();
 assert.ok(await page.locator("#result").isVisible());assert.equal(await page.locator("#error").textContent(),"");
 await page.reload();await page.waitForFunction(()=>document.querySelector("#reviewStatus")?.textContent.includes("3030頭"));
 await page.locator("#collectionTop").click();assert.ok((await page.locator("#collectionStats").textContent()).includes("生産 1頭"));assert.deepEqual(errors,[]);
 console.log("Public alpha smoke: automatic 3030 horses, expected coat count, pair selection, career, save/reload, zero JS errors PASS");
}finally{await browser.close();await new Promise(r=>server.close(r));}
