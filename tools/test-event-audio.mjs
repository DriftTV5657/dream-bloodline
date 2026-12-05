import assert from "node:assert/strict";
import {EVENT_THEMES} from "../preview/event-themes.mjs";
import {eventMotif} from "../preview/event-audio.mjs";
import {raceNarration,milestoneNarration} from "../preview/narration.mjs";
import {createMixer,MOTIFS} from "../preview/audio.mjs";
const phrases=new Set(),wins=new Set();
const made=[];
const context={state:"running",currentTime:10,destination:{},createOscillator(){const o={frequency:{},connect(){},disconnect(){},start(t){this.startAt=t;},stop(t){if(t===undefined)this.cancelled=true;else this.endAt=t;}};made.push(o);return o;},createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(v){assert.ok(v>0&&v<=.075);},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}};
const mixer=createMixer(context);
for(const eventId of Object.keys(EVENT_THEMES)){
 const r={eventId,grade:"G1",finish:1,popularity:3,week:73,fieldSize:18};
 const intro=eventMotif(r,"intro"),win=eventMotif(r,"champion");
 phrases.add(JSON.stringify(intro));wins.add(JSON.stringify(win));
 assert.equal(intro.length,6);assert.equal(win.length,10);
 assert.deepEqual(intro,eventMotif({...r,finish:18},"intro"));
 assert.ok(win.every(([at,f,d])=>at>=0&&f>=100&&f<2000&&d>0&&at+d<2.5));
 assert.equal(eventMotif({...r,grade:"G2"},"intro"),null);
 assert.equal(eventMotif(r,"heartbeat"),null);
 for(const phase of ["preview-dark","intro","start","stretch","red-rise","gold-rise","charge","finish"]){
  assert.equal(raceNarration(r,phase,{horse:"テスト"}),raceNarration({...r,finish:18},phase,{horse:"テスト"}));
  assert.equal(raceNarration(r,phase,{speed:8}),"");
  assert.equal(raceNarration(r,phase,{enabled:false}),"");
  assert.equal(raceNarration(r,phase,{mode:"simple"}),"");
 }
 assert.ok(raceNarration(r,"start").includes("18頭"));
 assert.ok(raceNarration(r,"result",{horse:"テスト"}).includes("制覇"));
 assert.ok(raceNarration({...r,finish:18},"result",{horse:"テスト"}).includes("18着"));
 mixer.cue("intro",{race:r});assert.equal(mixer.active(),18);
 mixer.cue("champion",{race:r});assert.equal(mixer.active(),27);
 mixer.cue("heartbeat",{race:r});assert.equal(mixer.active(),8);
 mixer.stop();assert.equal(mixer.active(),0);
 mixer.cue("champion",{race:r,speed:8});assert.equal(mixer.active(),0);
 mixer.cue("champion",{race:r,volume:0});assert.equal(mixer.active(),0);
}
assert.equal(phrases.size,Object.keys(EVENT_THEMES).length);
assert.equal(wins.size,phrases.size);
const r={eventId:"classic-2",grade:"G1",finish:1,popularity:3,week:73};
assert.ok(raceNarration({...r,finishGapSeconds:.03},"result").includes("僅差"));
assert.ok(raceNarration({...r,popularity:12},"result").includes("12番人気"));
assert.ok(raceNarration({...r,international:true},"result").includes("海外G1"));
assert.ok(raceNarration({...r,finish:2,marginSeconds:.04},"result").includes("わずかな差"));
assert.ok(!raceNarration({...r,finish:2,marginSeconds:.2},"result").includes("わずか"));
assert.ok(raceNarration({...r,grade:"OP"},"result").includes("先頭"));
assert.equal(eventMotif(null,"intro"),null);
mixer.cue("intro",{race:null});assert.equal(mixer.active(),MOTIFS.intro.length+12);mixer.stop();
for(const tag of ["FIRST G1","BLOODLINE AWAKENING","EXCEPTIONAL TALENT","TRIPLE CROWN","WORLD CHAMPION"]){
 assert.ok(milestoneNarration({tag},"テスト").startsWith("テスト"));
 assert.equal(milestoneNarration({tag},"テスト",{speed:8}),"");
 assert.equal(milestoneNarration({tag},"テスト",{enabled:false}),"");
}
assert.equal(milestoneNarration({tag:"unknown"},"テスト"),"");
console.log({introPhrases:phrases.size,victoryPhrases:wins.size});
