import assert from "node:assert/strict";
import {COATS,MARKS,GEARS,horseAppearance,appearanceLabel,customHorse,customSticker} from "../preview/horse-appearance.mjs";
import {horsePortrait,sceneMarkup} from "../preview/scenes.mjs";
assert.equal(COATS.length,8);
assert.equal(MARKS.length,4);
assert.equal(GEARS.length,4);
const combos=new Set(),coatSet=new Set(),markSet=new Set(),gearSet=new Set();
for(let i=0;i<1000;i++){
 const id="preview-"+i,p=horseAppearance(id);
 assert.deepEqual(p,horseAppearance(id));
 assert.ok(COATS[p.coatIndex]&&MARKS[p.mark]&&GEARS[p.gear]);
 assert.ok(appearanceLabel(p).length>0);
 assert.ok(p.original===null||p.original===COATS[p.coatIndex].asset);
 const number=i%18+1,svg=customHorse(p,number);
 assert.ok(svg.includes(">"+number+"</text>"));
 assert.ok(!customHorse(p,0).includes(">0</text>"));
 combos.add([p.coatIndex,p.mark,p.gear,p.cloth].join(":"));
 coatSet.add(p.coat);markSet.add(p.mark);gearSet.add(p.gear);
}
assert.equal(coatSet.size,8);assert.equal(markSet.size,4);assert.equal(gearSet.size,4);
assert.ok(combos.size>400);
const p={coatIndex:6,mark:2,gear:3,cloth:1,original:null},original={coatIndex:0,mark:0,gear:0,cloth:0,original:0};
assert.ok(horsePortrait(p,new Set([0])).includes(COATS[6].coat));
assert.ok(horsePortrait(original,new Set([0])).includes("chestnut.webp"));
assert.ok(!horsePortrait(original,new Set()).includes(".webp"));
for(const art of ["gate","gallop","stretch","portrait","finish","photo","first","legend","awakening","three-crowns","world-victory","trophy"]){
 const svg=sceneMarkup(art,{profile:p,number:18,available:new Set()});
 assert.ok(svg.includes(COATS[6].coat));
 assert.ok(svg.includes(">18</text>"));
 assert.ok(svg.startsWith("<svg"));
}
assert.ok(sceneMarkup("pedigree",{sireProfile:p,damProfile:original,available:new Set([0])}).includes("chestnut.webp"));
console.log({coats:coatSet.size,marks:markSet.size,gear:gearSet.size,combinations:combos.size});
