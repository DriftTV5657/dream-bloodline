import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepare,makeFoal,simulate,pedigree,rng} from '../review/preview/engine.mjs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const reg=read('review/generated/unified-registry.json'),db=prepare(reg,read('review/generated/game-profiles.json'));
assert.equal(db.map.size,3000);
assert.equal(db.sires.length,1833);assert.equal(db.dams.length,1159);
const sire=reg.horses.find(h=>h.name==='キタサンブラック'),dam=reg.horses.find(h=>h.name==='アーモンドアイ');
const p=pedigree(db,sire.id,dam.id);
assert(p.crosses.some(x=>x.name==='サンデーサイレンス'&&x.sire.includes(3)&&x.dam.includes(3)));
assert.equal(p.complete,false);assert.equal(p.riskPercent,null);
assert.throws(()=>makeFoal(db,dam.id,sire.id,'逆','seed'),/Invalid pairing/);
const gelding=reg.horses.find(h=>h.sex==='G');assert.throws(()=>makeFoal(db,gelding.id,dam.id,'test','seed'),/Invalid pairing/);
const r=rng('regression-v1');
let starts=0,wins=0,g1=0,injuries=0,maxStarts=0,unbeaten=0,winless=0,injuryEvents=0,injuredCareers=0;const routes={turf:0,dirt:0},gradeStarts={};
for(let i=0;i<10000;i++){
 const a=db.sires[Math.floor(r()*db.sires.length)],b=db.dams[Math.floor(r()*db.dams.length)];
 const f=makeFoal(db,a.id,b.id,'試験'+i,String(i)),c=simulate(f);
 assert.deepEqual(c,simulate(makeFoal(db,a.id,b.id,'試験'+i,String(i))));
 assert(c.fictional);assert(c.races.length>=1);assert.equal(c.races[0].grade,'新馬');
 assert.equal(c.summary.starts,c.races.length);assert.equal(c.summary.wins,c.races.filter(x=>x.finish===1).length);
 let prev=-Infinity,priorG1=false,winCount=0;const byYear={};
 for(const x of c.races){
  const t=x.age*12+x.month;assert(t-prev>=2);prev=t;
  byYear[x.age]=(byYear[x.age]||0)+1;assert(byYear[x.age]<=(x.age===2?4:6));gradeStarts[x.grade]=(gradeStarts[x.grade]||0)+1;
  assert(x.finish>=1&&x.finish<=x.field&&x.popularity>=1&&x.popularity<=x.field);
  assert(!priorG1||x.grade==='G1');assert(x.grade!=='未勝利'||winCount===0);
  if(x.name.startsWith('二歳'))assert.equal(x.age,2);
  if(['春のクラシック','若駒マイル杯','若駒ダービー','秋のクラシック'].includes(x.name))assert.equal(x.age,3);
  if(x.name.includes('女王杯')||x.name.includes('牝馬'))assert.equal(f.sex,'F');
  if(x.finish===1){winCount++;if(x.grade==='G1')priorG1=true;}
 }
 assert(c.summary.retirementAge<=(f.sex==='F'?6:7));
 for(const g of ['G1','G2','G3'])assert.equal(c.summary.gradedWins[g],c.races.filter(x=>x.grade===g&&x.finish===1).length);
 assert(Number.isInteger(c.summary.injuryEvents)&&c.summary.injuryEvents>=0);injuryEvents+=c.summary.injuryEvents;if(c.summary.injuryEvents>0)injuredCareers++;routes[c.races[0].surface]++;starts+=c.summary.starts;wins+=c.summary.wins;g1+=c.summary.gradedWins.G1;maxStarts=Math.max(maxStarts,c.summary.starts);if(c.summary.retirementReason.includes('故障'))injuries++;if(c.summary.wins===c.summary.starts)unbeaten++;if(c.summary.wins===0)winless++;
}
assert(injuries/10000>=.03&&injuries/10000<=.20,'Fictional injury retirement balance outside provisional target');
console.log(JSON.stringify({injuryEvents,injuredCareers,routes,gradeStarts,careers:10000,starts,wins,g1,injuries,maxStarts,unbeaten,winless,meanStarts:starts/10000,winRate:wins/starts}));
