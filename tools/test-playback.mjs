import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepare,makeFoal,simulate} from '../review/preview/engine.mjs';
import {playbackPlan,playCareer,frameText,SPEEDS} from '../review/preview/playback.mjs';
const db=prepare(JSON.parse(readFileSync('review/generated/unified-registry.json')),JSON.parse(readFileSync('review/generated/game-profiles.json')));
let frames=0,graded=0,normal=0,skips=0,celebrations=0,firstG1=0,firstGraded=0;const milestones={crown:0,streak:0,legend:0,retirement:0,dominant:0,hero:0};
for(let i=0;i<1000;i++){
 const c=simulate(makeFoal(db,db.sires[i%db.sires.length].id,db.dams[(i*19)%db.dams.length].id,'演出試験'+i,'visual-'+i));
 const before=JSON.stringify(c);
 for(const speed of SPEEDS){
  const p=playbackPlan(c,speed);
  assert.equal(p.filter(x=>x.stage==='result').length,c.races.length);
  for(const [j,r] of c.races.entries()){
   const f=p.filter(x=>x.index===j),g=['G1','G2','G3','JpnI','JpnII','JpnIII','地方重賞'].includes(r.grade);
   const expected=g&&speed!==0?['blackout','preview','gate',...(['G1','G2','JpnI','JpnII'].includes(r.grade)?['backstretch']:[]),'cutin','finishline','push','result',...(r.finish===1?['celebration']:[])]:['result'];
   assert.deepEqual(f.filter(x=>!Object.hasOwn(milestones,x.stage)).map(x=>x.stage),expected);
   for(const x of f.filter(x=>Object.hasOwn(milestones,x.stage))){
    assert(speed!==0);assert(frameText(x,r,c.foal).title);
    if(speed===1)milestones[x.stage]++;
    if(x.stage==='retirement'){assert.equal(j,c.races.length-1);assert.deepEqual(x.summary,c.summary);}
    else {assert.equal(r.finish,1);assert(x.stage==='dominant'?r.margin>=5:['G1','JpnI','地方重賞'].includes(r.grade));}
   }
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
console.log(JSON.stringify({careers:1000,speedVariants:5000,milestones,celebrations,firstG1,firstGraded,frames,graded,normal,skips,resultsUnchanged:true}));

const race=(name,age=3,finish=1,grade='G1')=>({name,age,finish,grade,surface:'turf',month:4,distance:2000,jockey:'架空騎手',field:16,popularity:1});
const fixture=races=>({foal:{name:'試験馬',sex:'F'},races,summary:{starts:races.length,wins:races.filter(x=>x.finish===1).length,retirementAge:3,retirementReason:'試験'}});
const classic=['春のクラシック','若駒ダービー','秋のクラシック'];
const filly=['春季牝馬クラシック','春季牝馬優駿','秋季牝馬クラシック'];
for(const [names,type] of [[classic,'classic'],[filly,'filly']]){
 const f=fixture(names.map(n=>race(n)));
 const p=playbackPlan(f);
 assert.equal(p.filter(x=>x.stage==='crown').length,1);
 assert.equal(p.find(x=>x.stage==='crown').crown,type);
 assert.deepEqual(p.filter(x=>x.stage==='streak').map(x=>x.streak),[2,3]);
 assert.equal(p.at(-1).stage,'retirement');
 assert(!playbackPlan(f,0).some(x=>x.stage!=='result'));
 for(const invalid of [names.map((n,i)=>race(n,i===1?4:3)),names.map((n,i)=>race(n,3,i===1?2:1)),names.map((n,i)=>race(n,3,1,i===1?'G2':'G1'))])assert(!playbackPlan(fixture(invalid)).some(x=>x.stage==='crown'));
}
assert(!playbackPlan({...fixture(filly.map(n=>race(n))),foal:{name:'牡馬',sex:'M'}}).some(x=>x.stage==='crown'));
const five=playbackPlan(fixture(Array.from({length:6},(_,i)=>race('G1試験'+i))));
assert.equal(five.filter(x=>x.stage==='legend').length,1);
assert.deepEqual(five.filter(x=>x.stage==='streak').map(x=>x.streak),[2,3,4,5,6]);
const interrupted=playbackPlan(fixture([race('A'),race('B',3,2),race('C'),race('D')]));
assert.deepEqual(interrupted.filter(x=>x.stage==='streak').map(x=>x.index),[3]);
const normalEnd=playbackPlan(fixture([race('未勝利',3,2,'未勝利')]));
assert.deepEqual(normalEnd.map(x=>x.stage),['result','retirement']);
console.log(JSON.stringify({milestoneFixtures:'passed',classic:true,filly:true,negativeConditions:true,streakReset:true,fifthG1Once:true,normalRetirement:true}));

const dirt=fixture(['若駒ダート第一冠','若駒ダート優駿','若駒ダート王座'].map(n=>race(n,3,1,'JpnI')));assert.equal(playbackPlan(dirt).find(x=>x.stage==='crown').crown,'dirt');

const regional=['地区春季三冠','地区初夏三冠','地区秋季三冠'].map(n=>({...race(n,3,1,'地方重賞'),region:'iwate'}));assert.equal(playbackPlan(fixture(regional)).find(x=>x.stage==='crown').crown,'regional');assert(!playbackPlan(fixture(regional.map((r,i)=>i===1?{...r,region:'saga'}:r))).some(x=>x.stage==='crown'));const sk=['南関東若駒杯','南関東若駒王座','南関東夏季優駿'].map(n=>({...race(n,3,1,'地方重賞'),region:'south-kanto'}));assert.equal(playbackPlan(fixture(sk)).find(x=>x.stage==='crown').crown,'south-kanto');

for(const [kind,names] of [['spring',['春季開幕王座','春季長距離杯','初夏グランプリ']],['autumn',['秋季中距離王座','秋季国際杯','冬季グランプリ']]]){
 const rs=names.map(n=>race(n,4));assert.equal(playbackPlan(fixture(rs)).find(x=>x.stage==='crown').crown,kind);
 assert(!playbackPlan(fixture(rs.map((x,i)=>i===1?{...x,age:5}:x))).some(x=>x.stage==='crown'));
}
const world=fixture([{...race('海外杯',4),venue:'overseas',margin:5}]);assert(playbackPlan(world).some(x=>x.stage==='hero'&&x.kind==='world'));assert(playbackPlan(world).some(x=>x.stage==='dominant'));assert(!playbackPlan(fixture([{...world.races[0],finish:2}])).some(x=>['hero','dominant'].includes(x.stage)));
