import {readFile,writeFile,copyFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const [root,out]=process.argv.slice(2);
const report=JSON.parse(await readFile(out+"/coat-pass2-report.json","utf8"));
const registry=await readFile(root+"/preview/alpha-registry.json");
assert.equal(createHash("sha256").update(registry).digest("hex"),report.registrySha256);
assert.equal(report.target,2561);assert.equal(report.known,469+report.newCount);assert.equal(report.known+report.remaining,3030);
if(!report.newCount)throw Error("No new evidence; do not overwrite live site");
await copyFile(out+"/coat-bulk.generated.mjs",root+"/preview/coat-bulk.generated.mjs");
const f=root+"/preview/real-coats.mjs";let coats=await readFile(f,"utf8");
coats=coats.replace('"./coat-bulk.generated.mjs"','"./coat-bulk.generated.mjs?v=coat02"');await writeFile(f,coats);
const a=root+"/preview/app.mjs";let app=await readFile(a,"utf8");
app=app.replace('"./real-coats.mjs"','"./real-coats.mjs?v=coat02"').replace('["en.wikipedia.org","ja.wikipedia.org","www.wikidata.org"].includes(u.hostname)','["en.wikipedia.org","ja.wikipedia.org","fr.wikipedia.org","de.wikipedia.org","it.wikipedia.org","es.wikipedia.org","pt.wikipedia.org","zh.wikipedia.org","www.wikidata.org"].includes(u.hostname)');
await writeFile(a,app);
const known=report.known,unknown=report.remaining.toLocaleString("ja-JP");
for(const name of ["preview/index.html","alpha-sources.html"]){const f=root+"/"+name;let s=await readFile(f,"utf8");s=s.replace("毛色469頭分・未確認2,561頭","毛色"+known.toLocaleString("ja-JP")+"頭分・未確認"+unknown+"頭").replace("毛色469頭分（出典候補含む）、未確認2,561頭","毛色"+known.toLocaleString("ja-JP")+"頭分（出典候補含む）、未確認"+unknown+"頭").replace("DB-20261206-PUBLIC-ALPHA-01","DB-20261206-PUBLIC-ALPHA-01-COAT02");if(name==="alpha-sources.html")s=s.replace("</body>",'<p>毛色更新第2弾：日本語・英語・フランス語・ドイツ語・イタリア語・スペイン語・ポルトガル語・中国語のWikipediaとWikidataを照合。個別の版へのリンクを追加データに保存。出典候補であり、未確認情報は推測で補完しません。</p></body>');await writeFile(f,s);}
const updated=JSON.parse(await readFile(root+"/preview/alpha-registry.json","utf8"));const {realCoat}=await import("file://"+root+"/preview/real-coats.mjs?v=coat02");
assert.equal(updated.horses.filter(h=>realCoat(h)).length,known);
for(const [id,c] of Object.entries(report.records)){const h=updated.horses.find(x=>x.id===id);assert.equal(realCoat(h).coat,c.coat);assert.equal(realCoat(h).source,c.source);}
assert.equal(createHash("sha256").update(await readFile(root+"/preview/alpha-registry.json")).digest("hex"),report.registrySha256);
console.log("Coat pass 2 actual game assignments verified:",report.newCount,"total",known,"unchanged registry SHA256",report.registrySha256);
