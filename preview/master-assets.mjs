// MASTER v1: exact byte identities of the five user-approved transparent WebP crops.
export const MASTER_ASSETS=Object.freeze([
 {name:"chestnut",bytes:61418,width:480,height:359,sha256:"adb236d9054afc58e1975b7b29349bea5c08d2ac9197c577b148d42af582355d"},
 {name:"dark-bay",bytes:55000,width:480,height:356,sha256:"1558c23c7ada8eafcea6d60b1374f98264f21deabc01884c73333dd70f64341a"},
 {name:"gray",bytes:63610,width:480,height:440,sha256:"f995d1e5842a980bdfa554b4acb472c2ff51ba2d36b5aef44796986b94ac4f15"},
 {name:"bay",bytes:65804,width:480,height:419,sha256:"e02a1221a9a70ff093da9b076bb0527aa086e889d35188081457b6a52e3bc77d"},
 {name:"masked",bytes:68208,width:480,height:429,sha256:"343e9576005696a19ca1fa7ac5265e6c16a313b717e325d7c39a01c8094e9bc0"}
].map(Object.freeze));
export function bytesToHex(bytes){return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");}
export async function verifyMasterAsset(asset,bytes,digest){
 if(bytes.byteLength!==asset.bytes)return false;
 return bytesToHex(await digest("SHA-256",bytes))===asset.sha256;
}
