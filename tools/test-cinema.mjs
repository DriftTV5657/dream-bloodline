import assert from "node:assert/strict";
import {raceLayers,celebrationDecoration,motionClasses} from "../preview/cinema.mjs";
import {sceneMarkup,horsePortrait} from "../preview/scenes.mjs";
import {stickerPath} from "../preview/stickers.mjs";
const available=new Set([0,1,2,3,4]);
for(const surface of ["turf","dirt"]){
 for(const art of ["gate","gallop","stretch","portrait","finish"]){
  const layer=raceLayers(surface,art),moving=["gallop","stretch"].includes(art);
  assert.equal(layer.behind.includes("cinema-streaks"),moving);
  assert.equal(layer.behind.includes(surface==="dirt"?"sand-particles":"grass-particles"),moving);
  assert.ok(!layer.behind.includes("<image"));
  for(let i=0;i<5;i++){
   const svg=sceneMarkup(art,{surface,profile:{original:i},available,number:18});
   assert.ok(svg.includes(stickerPath(i)));
   assert.ok(svg.includes("馬番 18"));
   assert.ok(!svg.includes("scale(-1"));
   assert.ok(!svg.includes("grayscale"));
   assert.ok(svg.includes("xMidYMid meet"));
   assert.equal(svg.includes("cinema-streaks"),moving);
   if(moving)assert.ok(svg.indexOf("cinema-particles")<svg.indexOf("<image"));
  }
 }
}
for(const art of ["first","trophy","legend","awakening","three-crowns","crowns","world-victory","world"]){
 assert.ok(celebrationDecoration(art).includes("celebration-sparks"));
 for(let i=0;i<5;i++){
  const svg=sceneMarkup(art,{profile:{original:i},available});
  assert.ok(svg.includes(stickerPath(i)));
  assert.ok(svg.indexOf("celebration-sparks")<svg.indexOf("<image"));
  assert.ok(!svg.includes("missing-horse"));
  if(art==="three-crowns"||art==="crowns")assert.ok(["crown-one","crown-two","crown-three"].every(c=>svg.includes(c)));
  if(art==="world"||art==="world-victory")assert.ok(svg.includes("world-orbit"));
 }
}
assert.equal(celebrationDecoration("none"),"");
for(const speed of [1,2,4,8]){
 assert.equal(motionClasses(speed),"motion-x"+speed);
 assert.equal(motionClasses(speed,true),"motion-x"+speed+" motion-paused");
}
assert.equal(motionClasses(99),"motion-x1");
for(let i=0;i<5;i++){
 assert.ok(horsePortrait({original:i},available).includes(stickerPath(i)));
 assert.ok(sceneMarkup("gallop",{profile:{original:i},available:new Set()}).includes("素材未導入"));
}
console.log("Master-preserving cinema tests passed");
