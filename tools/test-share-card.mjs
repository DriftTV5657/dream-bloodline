import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepare,makeFoal,simulate} from '../review/preview/engine.mjs';
import {cardData,paintCard,pngBlob,shareText,xIntent,cardFilename,CARD_WIDTH,CARD_HEIGHT} from '../review/preview/share-card.mjs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const db=prepare(read('review/generated/unified-registry.json'),read('review/generated/game-profiles.json'));
let cards=0,texts=0,winless=0,graded=0;
function mockCanvas(){
 const labels=[];
 const g={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},measureText:s=>({width:Array.from(s).length*Number(g.font.match(/(\d+)px/)?.[1]||20)*.95}),fillText(s,x,y){assert(typeof s==='string'&&Number.isFinite(x)&&Number.isFinite(y));assert(x>=0&&x<=1200&&y>=0&&y<=1200);labels.push(s);}};
 return {labels,getContext:()=>g,toBlob(cb,type){assert.equal(type,'image/png');cb(new Blob(['mock'],{type}));}};
}
for(let i=0;i<1000;i++){
 const c=simulate(makeFoal(db,db.sires[i%db.sires.length].id,db.dams[(i*19)%db.dams.length].id,i===0?'長い馬名'.repeat(10):'戦績試験'+i,'card-'+i));
 const before=JSON.stringify(c),d=cardData(c,db),cv=mockCanvas();
 assert.equal(d.starts,c.races.length);assert.equal(d.wins,c.races.filter(r=>r.finish===1).length);
 assert.equal(d.g1+d.g2+d.g3,c.races.filter(r=>r.finish===1&&['G1','G2','G3'].includes(r.grade)).length);
 assert(d.titles.length<=3);assert.equal(paintCard(cv,d),cv);assert.equal(cv.width,CARD_WIDTH);assert.equal(cv.height,CARD_HEIGHT);assert(cv.labels.includes('架空のゲーム戦績・開発版'));
 const blob=await pngBlob(cv);assert.equal(blob.type,'image/png');
 const url=new URL(xIntent(d));assert.equal(url.origin,'https://twitter.com');assert.equal(url.pathname,'/intent/tweet');assert.equal(url.searchParams.get('text'),shareText(d));assert(shareText(d).includes('#夢の産駒シミュレーター'));
 assert(Array.from(shareText(d)).length<=140);assert.equal(JSON.stringify(c),before);cards++;texts++;
 if(d.wins===0)winless++;if(d.g1+d.g2+d.g3>0)graded++;
}
assert(!/[\\/:*?"<>|]/.test(cardFilename({name:'悪い/名前?<>|'})));
const long={...cardData(simulate(makeFoal(db,db.sires[0].id,db.dams[0].id,'長い名前'.repeat(10),'long')),db),name:'長'.repeat(40),sire:'父'.repeat(70),dam:'母'.repeat(70)};
assert(Array.from(shareText(long)).length<=140);assert(shareText(long).includes('#夢の産駒シミュレーター'));
await assert.rejects(pngBlob({toBlob(cb){cb(null);}}),/PNG生成失敗/);
const html=readFileSync('review/preview/index.html','utf8');
for(const token of ['showShareCard(el,c)','navigator.canShare','navigator.clipboard','xIntent(d)','share-card.mjs','PNG画像を保存'])assert(html.includes(token));
console.log(JSON.stringify({cards,texts,winless,graded,canvasLayoutMock:true,pngMimeMock:true,resultsUnchanged:true}));
