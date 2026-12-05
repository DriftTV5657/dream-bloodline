import {MASTER_ASSETS,verifyMasterAsset} from "./master-assets.mjs";
// User-supplied sticker images. Asset pack is installed in preview/assets/horses/.
// Appearance is independent of traits, performance, mutation and race RNG.
export const HORSE_STICKERS=Object.freeze(MASTER_ASSETS.map(a=>a.name));
export function appearanceIndex(id){
 let h=2166136261;for(const ch of String(id??"")){h=Math.imul(h^ch.charCodeAt(0),16777619);}
 return (h>>>0)%HORSE_STICKERS.length;
}
export function stickerPath(index){
 if(!Number.isInteger(index)||index<0||index>=HORSE_STICKERS.length)throw Error("invalid sticker index");
 return "./assets/horses/"+HORSE_STICKERS[index]+".webp";
}
export async function preloadStickers(ImageCtor,{fetcher=globalThis.fetch,digest=globalThis.crypto?.subtle?.digest.bind(globalThis.crypto.subtle),urlApi=globalThis.URL}={}){
 const verified=new Set();verified.urls=new Map();
 if(!fetcher||!digest||!urlApi?.createObjectURL)return verified;
 await Promise.all(MASTER_ASSETS.map(async(asset,i)=>{
  let url;
  try{
   const response=await fetcher(stickerPath(i),{cache:"no-store"});
   if(!response.ok)return;
   const bytes=await response.arrayBuffer();
   if(!await verifyMasterAsset(asset,bytes,digest))return;
   url=urlApi.createObjectURL(new Blob([bytes],{type:"image/webp"}));
   const loaded=await new Promise(resolve=>{const img=new ImageCtor();img.onload=()=>resolve(img.naturalWidth===asset.width&&img.naturalHeight===asset.height);img.onerror=()=>resolve(false);img.src=url;});
   if(!loaded){urlApi.revokeObjectURL(url);return;}
   verified.urls.set(i,url);verified.add(i);
  }catch{if(url)urlApi.revokeObjectURL(url);}
 }));
 return verified;
}
export function stickerImage(index,x,y,w,h,available){
 if(!available?.has(index))return "";
 const path=available.urls?.get(index)??stickerPath(index);
 // Preserve the original illustration orientation, including the printed decorative number.
 return '<image href="'+path+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet"/>';
}
export function numberBadge(number,x,y){
 if(!Number.isInteger(number)||number<1||number>20)return "";
 return '<g transform="translate('+x+' '+y+')"><rect x="0" y="0" width="80" height="28" rx="8" fill="#102e25" stroke="#e8d19b" stroke-width="1.5"/><text x="40" y="19" text-anchor="middle" fill="#fff" font-size="14" font-weight="bold">馬番 '+number+'</text></g>';
}
