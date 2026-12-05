// User-supplied sticker images. Asset pack is installed in preview/assets/horses/.
// Appearance is independent of traits, performance, mutation and race RNG.
export const HORSE_STICKERS=Object.freeze(["chestnut","dark-bay","gray","bay","masked"]);
export function appearanceIndex(id){
 let h=2166136261;for(const ch of String(id??"")){h=Math.imul(h^ch.charCodeAt(0),16777619);}
 return (h>>>0)%HORSE_STICKERS.length;
}
export function stickerPath(index){
 if(!Number.isInteger(index)||index<0||index>=HORSE_STICKERS.length)throw Error("invalid sticker index");
 return "./assets/horses/"+HORSE_STICKERS[index]+".webp";
}
export async function preloadStickers(ImageCtor){
 const results=await Promise.all(HORSE_STICKERS.map((_,i)=>new Promise(resolve=>{const img=new ImageCtor();img.onload=()=>resolve(i);img.onerror=()=>resolve(null);img.src=stickerPath(i);})));
 return new Set(results.filter(i=>i!==null));
}
export function stickerImage(index,x,y,w,h,available){
 if(!available?.has(index))return "";
 const path=stickerPath(index);
 // Source drawings have different orientations; face right for the illustrated racing scene.
 const flip=[0,2,4].includes(index);
 return '<g transform="translate('+x+' '+y+')">'+(flip?'<g transform="translate('+w+' 0) scale(-1 1)">':'')+'<image href="'+path+'" x="0" y="0" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet"/>'+(flip?'</g>':'')+'</g>';
}
export function numberBadge(number,x,y){
 if(!Number.isInteger(number)||number<1||number>20)return "";
 return '<g transform="translate('+x+' '+y+')"><rect x="0" y="0" width="80" height="28" rx="8" fill="#102e25" stroke="#e8d19b" stroke-width="1.5"/><text x="40" y="19" text-anchor="middle" fill="#fff" font-size="14" font-weight="bold">馬番 '+number+'</text></g>';
}
