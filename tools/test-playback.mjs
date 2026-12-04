import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepare,makeFoal,simulate} from '../review/preview/engine.mjs';
import {playbackPlan,playCareer,frameText,SPEEDS} from '../review/preview/playback.mjs';
const db=prepare(JSON.parse(readFileSync('review/generated/unified-registry.json')),JSON.parse(readFileSync('review/generated/game-profiles.json')));
let frames=0,graded=0,normal=0,skips=0,celebrations=0,firstG1=0,firstGraded=0;
for(let i=0;i<1000;i++){
 const c=simulate(makeFoal(db,db.sires[i%db.sires.length].id,db.dams[(i*19)%db.dams.length].id,'演出試験'+i,'visual-'+i));
 const before=JSON.stringify(c);
 for(const speed of SPEEDS){
  const p=playbackPlan(c,speed);
  assert.equal(p.filter(x=>x.stage==='result').length,c.races.length);
  for(const [j,r] of c.races.entries()){
   const f=p.filter(x=>x.index===j),g=['G1','G2','G3'].includes(r.grade);
   const expected=g&&speed!==0?['blackout','preview','gate',...(['G1','G2'].includes(r.grade)?['backstretch']:[]),'cutin','finishline','push','result',...(r.finish===1?['celebration']:[])]:['result'];
   assert.deepEqual(f.map(x=>x.stage),expected);
   if(speed===1){for(const x of f.filter(x=>x.stage==='celebration')){celebrations++;if(x.milestone==='firstG1')firstG1++;if(x.milestone==='firstGraded')firstGraded++;assert.equal(r.finish,1);}}
   if(speed===8)assert(f.every(x=>x.ms<=275));
   assert.equal(f.filter(x=>x.interactive).length,g&&speed!==0?1:0);
   assert(f.every(x=>x.ms>=0&&Number.isInteger(x.ms)));
   assert.equal(frameText(f.find(x=>x.stage==='result'),r,c.foal).title,r.finish===1?'優勝！':r.finish+'着');
   if(speed===1){frames+=f.length;if(g)graded++;else normal++;}
  }
  const result=await playCareer(c,{speed,display:()=>{},wait:async()=>{}});
  assert.equal(result.shown,p.length);assert.equal(JSON.stringify(result.career),before);
 }
 let shown=0;
 const skipped=await playCareer(c,{display:()=>shown++,wait:async()=>{},shouldSkip:()=>shown>=3});
 assert.equal(skipped.shown,Math.min(3,playbackPlan(c).length));assert.equal(JSON.stringify(c),before);skips++;
}
assert.throws(()=>playbackPlan({races:[]},3),/Invalid/);
assert(celebrations>0&&firstG1>0&&firstGraded>0);
const html=readFileSync('review/preview/index.html','utf8');
for(const id of ['racePlayback','raceSpeed','racePush','raceSkipAll','raceSkipStage','raceProgress','raceGrade','quietMotion'])assert(html.includes('id="'+id+'"'));
assert(html.includes('value="8"'));
console.log(JSON.stringify({careers:1000,speedVariants:5000,celebrations,firstG1,firstGraded,frames,graded,normal,skips,resultsUnchanged:true}));
