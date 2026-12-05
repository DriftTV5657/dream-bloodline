import assert from "node:assert/strict";
import {createMixer,MOTIFS} from "../preview/audio.mjs";
import {sceneMarkup} from "../preview/scenes.mjs";
const made=[];
const context={state:"running",currentTime:10,destination:{},createOscillator(){const o={frequency:{},connect(){},disconnect(){},start(t){this.startAt=t;},stop(t){if(t===undefined)this.cancelled=true;else this.endAt=t;}};made.push(o);return o;},createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(v){assert.ok(v>0&&v<=.075);},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}};
const m=createMixer(context);
m.cue("champion");const championCount=MOTIFS.champion.length+17;assert.equal(m.active(),championCount);assert.ok(made.at(-1).startAt>10);
m.cue("heartbeat");assert.equal(m.active(),8);assert.ok(made.slice(0,championCount).every(o=>o.cancelled));
m.beat(0);assert.ok(m.active()>4);m.stop("sfx");assert.ok(m.active()>0);m.stop();assert.equal(m.active(),0);
m.cue("win",{speed:8});assert.equal(m.active(),0);m.cue("win",{volume:0});assert.equal(m.active(),0);
m.cue("win",{speed:2});assert.ok(made.at(-1).startAt<10.4);m.stop();
context.state="suspended";m.cue("win");assert.equal(m.active(),0);
context.state="running";m.beat(1,{volume:0});assert.equal(m.active(),0);
for(const art of ["gate","gallop","stretch","portrait","finish"]){
 const t=sceneMarkup(art),d=sceneMarkup(art,{surface:"dirt"});assert.ok(t.includes('viewBox="0 0 640 216"'));assert.ok(t.includes('fill="url(#turf)"'));assert.ok(d.includes('fill="url(#sand)"'));assert.ok(!t.includes("https://"));assert.ok(t!==d);
}
for(const art of ["crest","pedigree","trophy","crowns","world"])assert.ok(sceneMarkup(art).includes("<svg"));
assert.equal(sceneMarkup("none"),"");
assert.equal(sceneMarkup("<script>"),"");
console.log("Audio lifecycle, mute/fast mode and local visual assets passed");
