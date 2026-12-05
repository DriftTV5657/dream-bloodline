import {readFile,writeFile,cp,mkdir} from "node:fs/promises";
import {resolve} from "node:path";
import assert from "node:assert/strict";
import {openReviewRegistry} from "../preview/registry-bridge.mjs";
import {realCoat} from "../preview/real-coats.mjs";
const [registryPath,sitePath]=process.argv.slice(2);
if(!registryPath||!sitePath)throw Error("Usage: node tools/build-public-alpha.mjs registry.json site-dir");
const raw=JSON.parse(await readFile(registryPath,"utf8")),registry=openReviewRegistry(raw);
assert.equal(registry.count,3030);
const site=resolve(sitePath);await mkdir(site,{recursive:true});
await cp("engine",resolve(site,"engine"),{recursive:true});
await cp("preview",resolve(site,"preview"),{recursive:true,filter:src=>!/(?:registry-lab\.html|README\.md)$/.test(src)});
const root=resolve(site,"preview");
const data={schemaVersion:1,status:"alpha_public_candidate",publicationApproved:true,version:"0.01",horses:raw.horses.map(h=>{
 // Original independently assembled registry, not the old beta. Exclude source URLs explicitly referring to JBIS.
 const {id,name,sex,birthYear,coat,parents,provenance,source,labels}=h;
 const row={id,name,sex,birthYear,coat:coat??null,parents,provenance,source:source??{},...(labels?{labels}:{})};
 if(/https?:[^"\s]*jbis\./i.test(JSON.stringify(row)))throw Error("Restricted source URL: "+id);
 return row;
})};
assert.equal(data.horses.length,3030);
const coatCount=data.horses.filter(h=>realCoat(h)).length;
assert.equal(coatCount,469);
await writeFile(resolve(root,"alpha-registry.json"),JSON.stringify(data)+"\n");
let html=await readFile(resolve(root,"index.html"),"utf8");
html=html.replace('<meta name="robots" content="noindex,nofollow">','').replace("夢の産駒シミュレーター｜内部検証版","夢の産駒シミュレーター｜α版 Ver.0.01").replace(/<span class="tag">[^<]*<\/span>/,'<span class="tag">α版 Ver.0.01 / OPEN TEST / 実在馬候補3,030頭</span>').replace(/<main><p class="notice">[^]*?<\/p>/,'<main><p class="notice">α版オープンテスト。毛色469頭分・未確認2,561頭。馬名・血統は出典候補を含みます。能力・戦績・騎手起用は架空のシミュレーションです。<br><a href="../alpha-sources.html">データの出典・注意事項</a></p>').replace("実在馬データを読み込む（内部検証）","実在馬データ・モード設定").replace(/<p>未承認のレビュー用JSON[^<]*<\/p>/,'<p>公開α版は実在馬データを自動で読み込みます。外部共有・セーブ書き出しは実在馬モードでは現在無効です。旧ベータとローカル検証版の保存は別です。</p>').replace("レビュー用JSON<input","任意の検証用JSON<input").replace("架空馬モード｜実在馬JSONを選択してください","実在馬データを読み込み中…").replace(/app\.mjs\?v=[^"]+/, "app.mjs?v=DB-20261206-PUBLIC-ALPHA-01");
await writeFile(resolve(root,"index.html"),html);
let app=await readFile(resolve(root,"app.mjs"),"utf8");
app=app.replace('頭（公開未承認）｜端末内専用セーブ','頭（出典候補を含む）｜端末内専用セーブ');
app+=`
async function loadPublicAlpha(){
 const controls=["run","sire","dam","sireSearch","damSearch","random","recommend","collectionTop","reviewFile","reviewExit"];
 for(const id of controls)$(id).disabled=true;
 try{
  const res=await fetch(new URL("./alpha-registry.json",import.meta.url),{cache:"no-cache"});if(!res.ok)throw Error("HTTP "+res.status);
  const bytes=await res.text(),published=JSON.parse(bytes);
  if(published.status!=="alpha_public_candidate"||published.publicationApproved!==true||published.horses.length!==3030)throw Error("公開データの形式が不正です");
  // Keep review-mode storage and sharing safeguards in the public alpha.
  const internal={...published,status:"review_only_not_for_publication",publicationApproved:false,horses:published.horses.map(h=>({...h,publicationApproved:false}))};
  const registry=openReviewRegistry(internal),key=await reviewStorageKey(bytes);
  const founders=["M","F"].flatMap(sex=>registry.search(sex).map(h=>registry.lookup(h.id)));
  const loaded=loadReviewSave(localStorage,key,founders);
  reviewMode(registry,key,founders,loaded);
 }catch(e){text("error","公開αデータの読み込みに失敗しました： "+e.message);text("reviewStatus","実在馬データの読み込み失敗｜架空馬モードで開始できます");}
 finally{for(const id of controls)if(id!=="reviewExit")$(id).disabled=false;$( "reviewExit").disabled=!reviewRegistry;}
}
loadPublicAlpha();
`;
await writeFile(resolve(root,"app.mjs"),app);
await writeFile(resolve(site,"index.html"),'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>夢の産駒シミュレーター α版</title><meta http-equiv="refresh" content="0;url=preview/index.html"><link rel="canonical" href="https://drifttv5657.github.io/dream-bloodline/preview/index.html"></head><body><h1>夢の産駒シミュレーター α Ver.0.01</h1><a href="preview/index.html">ゲームを開始する</a></body></html>');
await writeFile(resolve(site,".nojekyll"),"");
await writeFile(resolve(site,"alpha-sources.html"),'<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>α版 データ出典</title><body><h1>α版 Ver.0.01 — データ出典・注意事項</h1><p>運営者公開承認済みの試験版。3,030件の候補レコードを収録。個別の史実・出典は確認中で、全件の正確性や第三者の推奨を意味しません。毛色469頭分（出典候補含む）、未確認2,561頭。</p><p>構造化データ: <a href="https://www.wikidata.org/wiki/Wikidata:Licensing">Wikidata (CC0)</a>。Wikipediaの記載から抽出した事実および出典候補: <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>。元の情報へのリンクは<a href="preview/alpha-registry.json">個体データ</a>および<a href="preview/coat-bulk.generated.mjs">毛色追加データ</a>、<a href="preview/real-coats.mjs">個別毛色候補</a>を参照してください。毛色の日本語分類への変換とゲーム向け整理を実施。JBISの旧データは再利用しません。出典未確認の手入力候補は確定史実として扱いません。</p><p>競走能力、成長、成績、配合相性、騎手起用・実況は架空のゲーム内表現。血統の欠損は共通祖先なしを意味しません。実在の団体・人物の公式サービスではありません。旧版セーブとの互換性は保証しません。</p><p><a href="preview/index.html">ゲームに戻る</a></p></body></html>');
console.log(JSON.stringify({horses:data.horses.length,coatCount,site}));
