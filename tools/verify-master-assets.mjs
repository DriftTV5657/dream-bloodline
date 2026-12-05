import {readFile} from "node:fs/promises";
import {webcrypto} from "node:crypto";
import {MASTER_ASSETS,verifyMasterAsset} from "../preview/master-assets.mjs";
let failures=0;
for(const asset of MASTER_ASSETS){
 try{
 const bytes=await readFile(new URL("../preview/assets/horses/"+asset.name+".webp",import.meta.url));
 const ok=await verifyMasterAsset(asset,bytes,webcrypto.subtle.digest.bind(webcrypto.subtle));
 console.log((ok?"PASS ":"FAIL ")+asset.name+" ("+bytes.length+" bytes)");if(!ok)failures++;
 }catch(e){console.error("MISSING "+asset.name+": "+e.message);failures++;}
}
console.log((MASTER_ASSETS.length-failures)+"/"+MASTER_ASSETS.length+" approved assets verified.");
if(failures)process.exitCode=1;
