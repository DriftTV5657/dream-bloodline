import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RaceAudio,normalizeAudio,DEFAULT_AUDIO,audioCue} from '../review/preview/audio.mjs';
import {prepare,makeFoal,simulate} from '../review/preview/engine.mjs';
import {playbackPlan,SPEEDS} from '../review/preview/playback.mjs';
assert.deepEqual(normalizeAudio(null),DEFAULT_AUDIO);
assert.deepEqual(normalizeAudio({bgm:2,sfx:-2,voice:NaN}),{bgm:1,sfx:0,voice:.65});
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
class MockAudio{constructor(){this.state='suspended';this.currentTime=0;this.destination={};}async resume(){this.state='running';}createGain(){return {gain:param(),connect(){},disconnect(){}};}createOscillator(){return {frequency:param(),connect(){},disconnect(){},start(){},stop(){if(this.stopped)throw Error('Already stopped');this.stopped=true;}};}}
let speeches=0,cancels=0;
const env={AudioContext:MockAudio,SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},speechSynthesis:{getVoices:()=>[{lang:'ja-JP'}],speak(){speeches++;},cancel(){cancels++;}}};
const a=new RaceAudio(env);assert(await a.unlock());
const race={grade:'G1',name:'試験杯',finish:1},foal={name:'試験馬'};
a.frame({stage:'preview'},race,foal,1);assert(a.nodes.size>0);assert(a.voiceActive);
a.silence();assert.equal(a.nodes.size,0);assert(!a.voiceActive);assert(cancels>0);
a.setVolumes({bgm:0,sfx:0,voice:0});a.frame({stage:'celebration'},race,foal,1);assert.equal(a.nodes.size,0);assert(!a.voiceActive);
a.setVolumes(DEFAULT_AUDIO);a.frame({stage:'preview'},race,foal,1);a.frame({stage:'result'},race,foal,8);assert.equal(a.nodes.size,0);assert(!a.voiceActive);
const unsupported=new RaceAudio({});assert.equal(await unsupported.unlock(),false);unsupported.frame({stage:'preview'},race,foal,1);unsupported.silence();
const db=prepare(JSON.parse(readFileSync('review/generated/unified-registry.json')),JSON.parse(readFileSync('review/generated/game-profiles.json')));
let frames=0,silentFrames=0,voiceFrames=0,musicFrames=0,effectFrames=0;
for(let i=0;i<1000;i++){
 const c=simulate(makeFoal(db,db.sires[i%db.sires.length].id,db.dams[(i*19)%db.dams.length].id,'音響試験'+i,'audio-'+i)),before=JSON.stringify(c);
 for(const speed of SPEEDS)for(const f of playbackPlan(c,speed)){
  const r=c.races[f.index],cue=audioCue(f,r,c.foal,speed);frames++;
  if(speed===0||speed===8||(!['G1','G2','G3','JpnI','JpnII','JpnIII','地方重賞'].includes(r.grade)&&f.stage!=='retirement')){assert.deepEqual(cue,{music:null,effect:null,voice:null});silentFrames++;}
  if(speed>=4)assert.equal(cue.voice,null);
  if(cue.voice)voiceFrames++;if(cue.music)musicFrames++;if(cue.effect)effectFrames++;
 }
 assert.equal(JSON.stringify(c),before);
}
assert(voiceFrames>0&&musicFrames>0&&effectFrames>0);
console.log(JSON.stringify({audioCareers:1000,audioFrames:frames,silentFrames,voiceFrames,musicFrames,effectFrames,mockSpeechCalls:speeches,cleanupPassed:true}));

for(const stage of ['crown','legend','streak','retirement']){const f={stage,crown:'classic',streak:2};const cue=audioCue(f,race,foal,1);assert(cue.effect&&cue.voice);assert.deepEqual(audioCue(f,race,foal,8),{music:null,effect:null,voice:null});}
assert.equal(audioCue({stage:'retirement'},{...race,grade:'未勝利'},foal,1).music,'farewell');
