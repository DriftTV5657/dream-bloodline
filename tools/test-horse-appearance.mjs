import assert from "node:assert/strict";
import {MASTER_NAMES,horseAppearance,appearanceLabel} from "../preview/horse-appearance.mjs";
import {stickerPath,appearanceIndex} from "../preview/stickers.mjs";
import {horsePortrait,sceneMarkup} from "../preview/scenes.mjs";
const all=new Set([0,1,2,3,4]),none=new Set(),seen=new Set();
assert.equal(MASTER_NAMES.length,5);
for(let i=0;i<1000;i++){
 const id="preview-"+i,p=horseAppearance(id);
 assert.deepEqual(p,horseAppearance(id));assert.equal(p.original,appearanceIndex(id));
 assert.ok(p.original>=0&&p.original<5);seen.add(p.original);
 assert.ok(horsePortrait(p,all).includes(stickerPath(p.original)));
 assert.ok(horsePortrait(p,none).includes("素材未導入"));
 assert.ok(!horsePortrait(p,none).includes("<image"));
 assert.ok(appearanceLabel(p,none).includes("素材未導入"));
}
assert.equal(seen.size,5);
const arts=["gate","gallop","stretch","portrait","finish","photo","first","legend","awakening","three-crowns","world-victory","trophy","crest","crowns","world"];
for(let i=0;i<5;i++)for(const art of arts){
 const p={original:i},svg=sceneMarkup(art,{profile:p,number:18,available:all});
 assert.ok(svg.includes(stickerPath(i)));
 assert.ok(!svg.includes("scale(-1"));
 assert.ok(!svg.includes("missing-horse"));
 assert.ok(!sceneMarkup(art,{profile:p,available:none}).includes("<image"));
 assert.ok(sceneMarkup(art,{profile:p,available:none}).includes("素材未導入"));
 if(["gate","gallop","stretch","portrait","finish","photo"].includes(art))assert.ok(svg.includes("馬番 18"));
}
const pair=sceneMarkup("pedigree",{sireProfile:{original:2},damProfile:{original:4},available:all});
assert.ok(pair.includes(stickerPath(2)));assert.ok(pair.includes(stickerPath(4)));
assert.ok(sceneMarkup("pedigree",{sireProfile:{original:2},damProfile:{original:4},available:new Set([2])}).includes("素材未導入"));
console.log("Master artwork only, five fixed identities and no redraw fallback passed");
