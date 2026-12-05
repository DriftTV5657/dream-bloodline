import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
const root=resolve(fileURLToPath(new URL("..",import.meta.url)));
const mime={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".webp":"image/webp",".png":"image/png"};
createServer(async(req,res)=>{try{const path=decodeURIComponent(new URL(req.url,"http://localhost").pathname);const p=resolve(root,"."+path);if(!p.startsWith(root+sep)||!["preview","engine"].includes(path.split("/")[1]))throw Error("invalid path");res.setHeader("Cache-Control","no-store, no-cache, must-revalidate");res.setHeader("Content-Type",mime[extname(p)]??"application/octet-stream");res.end(await readFile(p));}catch{res.statusCode=404;res.end("Not found");}}).listen(8765,"127.0.0.1",()=>console.log("Open http://127.0.0.1:8765/preview/index.html"));
