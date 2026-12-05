import assert from "node:assert/strict";
import {finaleFrames,speechGrace,nextSpeechWait} from "../preview/finale.mjs";
import {specialVictory} from "../preview/special.mjs";
import {racePresentation} from "../preview/presentation.mjs";
import {sceneMarkup} from "../preview/scenes.mjs";
import {stickerPath} from "../preview/stickers.mjs";
import {MOTIFS} from "../preview/audio.mjs";
const r={eventId:"classic-3",grade:"G1",age:3,week:94,popularity:5,finish:1,finishGapSeconds:.03,surface:"turf",distance:3000};
const history=[{...r,eventId:"classic-1",week:65},{...r,eventId:"classic-2",week:73},r];
const milestones=specialVictory(r,{history});
const options={history,milestones};
const frames=finaleFrames(r,options);
assert.deepEqual(frames.map(f=>f.tag),["PHOTO CONFIRMED","DREAM BLOODLINE","TRIPLE CROWN","CROWN FINALE"]);
assert.ok(frames[0].detail.includes("0.03秒"));
assert.ok(frames.at(-1).detail.includes("皐月賞 1着 ／ 日本ダービー 1着 ／ 菊花賞 1着"));
for(const finish of [2,3,18])assert.deepEqual(finaleFrames({...r,finish},options),[]);
for(const gap of [null,0,.06,-1,NaN])assert.ok(!finaleFrames({...r,finishGapSeconds:gap},options).some(f=>f.tag==="PHOTO CONFIRMED"));
for(const gap of [.01,.05])assert.ok(finaleFrames({...r,finishGapSeconds:gap},options).some(f=>f.tag==="PHOTO CONFIRMED"));
for(const o of [{enabled:false},{speed:8},{mode:"simple"}])assert.deepEqual(finaleFrames(r,{...options,...o}),[]);
assert.deepEqual(finaleFrames(r,{...options,mode:"standard"}),milestones);
assert.ok(!finaleFrames(r,{...options,history:history.slice(1)}).some(f=>f.tag==="CROWN FINALE"));
assert.ok(!finaleFrames(r,{...options,history:history.map(x=>({...x,age:4}))}).some(f=>f.tag==="CROWN FINALE"));
assert.ok(!finaleFrames(r,{...options,milestones:[]}).some(f=>f.tag==="CROWN FINALE"));
assert.deepEqual(finaleFrames({...r,grade:"OP"},options),[]);assert.deepEqual(finaleFrames({...r,grade:"OP"},{milestones:[{tag:"FIRST WIN"}]}),[{tag:"FIRST WIN"}]);
assert.deepEqual(finaleFrames({...r,grade:"G2"},{history:[],milestones:[]}).map(f=>f.tag),["PHOTO CONFIRMED"]);
assert.ok(finaleFrames({...r,grade:"Jpn1"},{history:[],milestones:[]}).some(f=>f.title==="Jpn1 VICTORY"));
const preview=racePresentation(r);
assert.deepEqual(preview,racePresentation({...r,finish:18,finishGapSeconds:null}));
assert.equal(preview.filter(f=>f.cls.includes("slow-finish")).length,1);
assert.equal(preview.find(f=>f.cls.includes("slow-finish")).ms,1900);
assert.ok(!racePresentation(r,{mode:"standard"}).some(f=>f.cls.includes("slow-finish")));
const available=new Set([0,1,2,3,4]);
for(const f of frames){
 assert.ok(MOTIFS[f.cue]?.length>0);
 for(let i=0;i<5;i++){
  const svg=sceneMarkup(f.art,{profile:{original:i},available});
  assert.ok(svg.includes(stickerPath(i)));
  assert.ok(svg.includes("xMidYMid meet"));
  assert.ok(!svg.includes("scale(-1"));
 }
}
assert.ok(sceneMarkup("victory-logo",{available}).includes("giant-logo"));
assert.ok(["crown-one","crown-two","crown-three"].every(c=>sceneMarkup("crown-finale",{available}).includes(c)));
for(const speed of [1,2,4,8]){
 let remaining=speechGrace(speed),total=0;
 while(remaining>0){const delay=nextSpeechWait(remaining,true);assert.ok(delay>0&&delay<=100);remaining-=delay;total+=delay;}
 assert.equal(total,speed===1?3500:speed===2?600:0);
 assert.equal(nextSpeechWait(1000,false),0);
 assert.equal(nextSpeechWait(0,true),0);
}
console.log("Finale, real close-gap boundaries, unchanged art and bounded speech wait passed");
