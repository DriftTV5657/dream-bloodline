import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import {MASTER_ASSETS} from '../preview/master-assets.mjs';
import {preloadStickers,stickerPath,stickerImage} from '../preview/stickers.mjs';
const buffers=await Promise.all(MASTER_ASSETS.map(a=>readFile(new URL('../preview/assets/horses/'+a.name+'.webp',import.meta.url))));
const digest=webcrypto.subtle.digest.bind(webcrypto.subtle);
let count=0;const ok=(v)=>{assert.ok(v);count++;};
async function run({missing=-1,changed=-1,wrongSize=-1}={}){
 const urls=new Map();let seq=0;
 const fetcher=async path=>{const i=MASTER_ASSETS.findIndex((_,j)=>stickerPath(j)===path);if(i===missing)return new Response('',{status:404});const b=Buffer.from(buffers[i]);if(i===changed)b[100]^=1;return new Response(b);};
 const urlApi={createObjectURL(blob){const url='blob:mock-'+seq++;urls.set(url,blob);return url;},revokeObjectURL(url){urls.delete(url);}};
 class ImageMock{set src(url){const blob=urls.get(url),i=MASTER_ASSETS.findIndex(a=>a.bytes===blob.size);this.naturalWidth=MASTER_ASSETS[i].width+(i===wrongSize?1:0);this.naturalHeight=MASTER_ASSETS[i].height;this.onload();}}
 const result=await preloadStickers(ImageMock,{fetcher,digest,urlApi});
 for(let i=0;i<5;i++){const expected=![missing,changed,wrongSize].includes(i);ok(result.has(i)===expected);ok(result.urls.has(i)===expected);const svg=stickerImage(i,0,0,174,128,result);ok(expected?svg.includes(result.urls.get(i))&&svg.includes('xMidYMid meet'):svg==='');}
 ok(urls.size===result.size);return result;
}
await run();for(let i=0;i<5;i++){await run({missing:i});await run({changed:i});await run({wrongSize:i});}
console.log(count+' asset loader assertions passed with actual WebP bytes, real SHA-256, mock decoder');
