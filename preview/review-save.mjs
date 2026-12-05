import {bindReviewSave,emptySave,validateSave} from "./save.mjs";
export async function reviewStorageKey(raw,cryptoImpl=globalThis.crypto){
 const bytes=new TextEncoder().encode(raw);
 const hash=await cryptoImpl.subtle.digest("SHA-256",bytes);
 return "dream-bloodline.rebuild.review.v1."+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
export function loadReviewSave(storage,key,founders){
 const raw=storage.getItem(key);
 if(raw!==null&&raw.length>20000000)throw Error("レビュー用セーブが大きすぎます");
 return bindReviewSave(raw===null?emptySave():JSON.parse(raw),founders);
}
export function storeReviewSave(storage,key,save){
 const raw=JSON.stringify(validateSave(save));
 if(raw.length>20000000)throw Error("レビュー用セーブが大きすぎます");
 storage.setItem(key,raw);
}
