import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepare,makeFoal,simulate} from '../review/preview/engine.mjs';
import {playbackPlan,playCareer,frameText} from '../review/preview/playback.mjs';
const db=prepare(JSON.parse(readFileSync('review/generated/unified-registry.json')),JSON.parse(readFileSync('review/generated/game-profiles.json')));
let frames=0,graded=0,normal=0,skips=0;
for(let i=0;i<1000;i++){
 const c=simulate(makeFoal(db,db.sires[i%db.sires.length].id,db.dams[(i*19)%db.dams.length].id,'演出試験'+i,'visual-'+i));
 const before=JSON.stringify(c);
 for(const speed of [0,1,2,4]){
  const p=playbackPlan(c,speed);
  assert.equal(p.filter(x=>x.stage==='result').length,c.races.length);
  for(const [j,r] of c.races.entries()){
   const f=p.filter(x=>x.index===j),g=['G1','G2','G3'].includes(r.grade);
   assert.deepEqual(f.map(x=>x.stage),g&&speed!==0?['blackout','preview','cutin','push','result']:['result']);
   assert.equal(f.filter(x=>x.interactive).length,g&&speed!==0?1:0);
   assert(f.every(x=>x.ms>=0&&Number.isInteger(x.ms)));
   assert.equal(frameText(f.at(-1),r,c.foal).title,r.finish===1?'優勝！':r.finish+'着');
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
const html=readFileSync('review/preview/index.html','utf8');
for(const id of ['racePlayback','raceSpeed','racePush','raceSkipAll','raceSkipStage','raceProgress'])assert(html.includes('id="'+id+'"'));
console.log(JSON.stringify({careers:1000,speedVariants:4000,frames,graded,normal,skips,resultsUnchanged:true}));
