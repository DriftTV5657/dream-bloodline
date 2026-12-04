import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepare,makeFoal,simulate,pedigree,rng,recommendPair,JOCKEYS,LOCAL_JOCKEYS,emptyStable,restoreStable,registerRetired,STABLE_LIMIT,VERSION,LEGACY_VERSION,V5_VERSION,V6_VERSION,V7_VERSION,V8_VERSION,V9_VERSION,V10_VERSION,V11_VERSION,V12_VERSION,V13_VERSION,GROWTH_CURVES,growthProfile,growthAt,trainingMonth,individualTraits,aptitudeEffect,dayCondition,raceIncidents,adjustedStrength,paceImpact,paceResult,racePace,RUN_STYLES,PACES,PROGRAMME,TRIALS,entryDecision,earnedMoney,classForMoney,OVERSEAS,careerMilestones,ROUTES,REGIONS,availableRoutes,juvenileReport,emptyCollection,collectionView,recordCareer,ACHIEVEMENTS,HALL_LIMIT} from '../review/preview/engine.mjs';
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
let recommendations=0,recommendationScore=0,randomScore=0;
for(const mode of ['balanced','turf','dirt','speed','stamina'])for(let i=0;i<200;i++){
 const p=recommendPair(db,i,mode);
 assert.deepEqual(p,recommendPair(db,i,mode));
 assert.equal(db.map.get(p.sireId).sex,'M');assert.equal(db.map.get(p.damId).sex,'F');
 assert(!pedigree(db,p.sireId,p.damId).crosses.some(z=>Math.min(...z.sire)+Math.min(...z.dam)<=3));
 assert(p.known<=p.total);assert(Number.isFinite(p.score));recommendations++;
}
assert.throws(()=>recommendPair(db,1,'invalid'),/Invalid/);
let rides=0,changes=0,substitutions=0,permanent=0,stableCareers=0;
let crowns=0,fillyCrowns=0,classicStarts=0,starts=0,wins=0,g1=0,injuries=0,maxStarts=0,unbeaten=0,winless=0,injuryEvents=0,injuredCareers=0;const routes={turf:0,dirt:0},gradeStarts={};
for(let i=0;i<10000;i++){
 const a=db.sires[Math.floor(r()*db.sires.length)],b=db.dams[Math.floor(r()*db.dams.length)];
 const f=makeFoal(db,a.id,b.id,'試験'+i,String(i)),c=simulate(f);
 assert.deepEqual(c,simulate(makeFoal(db,a.id,b.id,'試験'+i,String(i))));
 assert(c.fictional);assert(c.races.length>=1);assert.equal(c.races[0].grade,'新馬');
 assert.equal(c.summary.starts,c.races.length);assert.equal(c.summary.wins,c.races.filter(x=>x.finish===1).length);
 let priorTrial=null,prev=-Infinity,priorG1=false,winCount=0,priorRide=null,priorMain=null,priorAffiliation=null,localChanges=0,localTemp=0,localPermanent=0;const byYear={};
 for(const x of c.races){
  const pool=x.affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS;assert(pool.includes(x.jockey)&&pool.includes(x.mainJockey));assert(x.affiliation!=='local'||x.surface==='dirt');assert(['exchange','overseas'].includes(x.venue)||x.venue===x.affiliation);
  if(priorRide&&x.jockey!==priorRide)localChanges++;
  if(priorMain&&x.mainJockey!==priorMain&&priorAffiliation===x.affiliation){localPermanent++;assert.equal(x.rideReason,'主戦変更（成績を考慮）');}
  if(x.jockey!==x.mainJockey){localTemp++;assert.equal(x.rideReason,'一時的な代打');assert(!priorRide||priorRide===priorMain);}
  priorRide=x.jockey;priorMain=x.mainJockey;priorAffiliation=x.affiliation;
  const t=x.age*12+x.month;assert(t-prev>=2||(t-prev===1&&priorTrial===x.name)||(t-prev===1&&x.affiliation==='local')||(t-prev===1&&((x.age===3&&['春季牝馬優駿','若駒ダービー'].includes(x.name))||(x.age>=4&&((c.summary.route==='autumn'&&['秋季国際杯','冬季グランプリ'].includes(x.name))||(c.summary.route==='spring'&&['春季長距離杯','初夏グランプリ'].includes(x.name))||(c.summary.route==='dirt-middle'&&x.name==='冬季ダート大賞'))))));prev=t;priorTrial=x.trialFor;
  assert(Number.isFinite(x.margin)&&x.margin>=.1&&x.margin<=18);assert(Number.isFinite(x.final3f)&&x.final3f>=30&&x.final3f<=45);
  byYear[x.age]=(byYear[x.age]||0)+1;assert(byYear[x.age]<=(x.age===2?4:8));gradeStarts[x.grade]=(gradeStarts[x.grade]||0)+1;
  assert(x.finish>=1&&x.finish<=x.field&&x.popularity>=1&&x.popularity<=x.field);
  assert(!priorG1||['G1','JpnI'].includes(x.grade));assert(x.grade!=='未勝利'||winCount===0);
  if(x.name.startsWith('二歳'))assert.equal(x.age,2);
  if(['春のクラシック','若駒マイル杯','若駒ダービー','秋のクラシック'].includes(x.name))assert.equal(x.age,3);
  if(x.name.includes('女王杯')||x.name.includes('牝馬'))assert.equal(f.sex,'F');
  if(x.finish===1){winCount++;if(['G1','JpnI'].includes(x.grade))priorG1=true;}
 }
 assert(localPermanent<=2);assert.equal(c.summary.permanentChanges,localPermanent);assert.equal(c.summary.temporaryRides,localTemp);if(!c.summary.transfers.length)assert.equal(c.summary.mainJockey,priorMain);rides+=c.races.length;changes+=localChanges;substitutions+=localTemp;permanent+=localPermanent;if(localChanges===0)stableCareers++;
 const won=new Set(c.races.filter(x=>x.age===3&&x.grade==='G1'&&x.finish===1).map(x=>x.name));if(['春のクラシック','若駒ダービー','秋のクラシック'].every(x=>won.has(x)))crowns++;if(['春季牝馬クラシック','春季牝馬優駿','秋季牝馬クラシック'].every(x=>won.has(x)))fillyCrowns++;classicStarts+=c.races.filter(x=>x.age===3&&['春のクラシック','若駒ダービー','秋のクラシック','春季牝馬クラシック','春季牝馬優駿','秋季牝馬クラシック'].includes(x.name)).length;
 if(c.summary.route){const route=ROUTES.find(x=>x.id===c.summary.route);assert(route);if(!c.summary.transfers.length)assert(c.races.filter(x=>x.age>=3).every(x=>x.surface===route.surface));}
 assert(c.summary.retirementAge<=(f.sex==='F'?6:7));
 for(const g of ['G1','G2','G3'])assert.equal(c.summary.gradedWins[g],c.races.filter(x=>x.grade===g&&x.finish===1).length);
 assert(Number.isInteger(c.summary.injuryEvents)&&c.summary.injuryEvents>=0);injuryEvents+=c.summary.injuryEvents;if(c.summary.injuryEvents>0)injuredCareers++;routes[c.races[0].surface]++;starts+=c.summary.starts;wins+=c.summary.wins;g1+=c.summary.gradedWins.G1;maxStarts=Math.max(maxStarts,c.summary.starts);if(c.summary.retirementReason.includes('故障'))injuries++;if(c.summary.wins===c.summary.starts)unbeaten++;if(c.summary.wins===0)winless++;
}
assert(injuries/10000>=.03&&injuries/10000<=.20,'Fictional injury retirement balance outside provisional target');
assert(changes/(rides-10000)<.18,'Too frequent jockey changes');
console.log(JSON.stringify({crowns,fillyCrowns,classicStarts,recommendations,rides,changes,substitutions,permanent,stableCareers,jockeyContinuation:1-changes/(rides-10000),injuryEvents,injuredCareers,routes,gradeStarts,careers:10000,starts,wins,g1,injuries,maxStarts,unbeaten,winless,meanStarts:starts/10000,winRate:wins/starts}));

const baseSize=db.map.size;
let stable=emptyStable(),current=db,previous=null,first=null,ownedM=0,ownedF=0;
for(let i=0;i<STABLE_LIMIT;i++){
 const a=previous?.sex==='M'?previous:sire,b=previous?.sex==='F'?previous:dam;
 const career=simulate(makeFoal(current,a.id,b.id,'同名テスト馬','generation-'+i));
 const result=registerRetired(db,stable,career);
 stable=result.save;current=result.db;previous=result.horse;first??=previous;
 assert.equal(previous.generation,i+1);assert.equal(previous.parents.sire,a.id);assert.equal(previous.parents.dam,b.id);
 assert.equal(previous.name,'同名テスト馬');assert.equal(current.map.size,baseSize+i+1);
 assert.deepEqual(current.p.get(previous.id),{id:previous.id,...career.foal.stats,preferredDistance:career.foal.preferredDistance,growth:career.foal.growth,origin:'fictional_game_balance'});
 assert.deepEqual(previous.career,career.summary);
 if(previous.sex==='M')ownedM++;else ownedF++;
 if(i===0)assert.throws(()=>registerRetired(db,stable,career),/登録済み/);
}
assert(ownedM>0&&ownedF>0);
assert.equal(db.map.size,baseSize);
const restored=restoreStable(db,JSON.parse(JSON.stringify(stable)));
assert.deepEqual(restored.horses,[...current.map.values()].filter(h=>h.provenance==='fictional_offspring'));
assert.deepEqual([...restored.db.p],[...current.p]);
assert.equal(restored.db.sires.length,db.sires.length+ownedM);
assert.equal(restored.db.dams.length,db.dams.length+ownedF);
assert.equal(restored.horses.at(-1).generation,STABLE_LIMIT);
assert.throws(()=>registerRetired(db,stable,simulate(makeFoal(db,sire.id,dam.id,'over','extra'))),/最大200頭/);
assert.throws(()=>restoreStable(db,{...stable,engineVersion:'old'}),/Unsupported/);
assert.throws(()=>restoreStable(db,{...stable,entries:[{...stable.entries[0],sireId:'bred-1'}]}),/Invalid pairing/);
assert.throws(()=>restoreStable(db,{...stable,entries:[stable.entries[0],{...stable.entries[0],id:'bred-2'}]}),/Duplicate/);
assert.throws(()=>restoreStable(db,{...stable,entries:[{...stable.entries[0],id:sire.id}]}),/Invalid stable/);
assert.throws(()=>restoreStable(db,{...stable,entries:[...stable.entries,stable.entries[0]]}),/Unsupported/);
const invalid=simulate(makeFoal(db,sire.id,dam.id,'forged','tamper'));
invalid.summary.wins++;
assert.throws(()=>registerRetired(db,emptyStable(),invalid),/replay mismatch/);
assert.equal(db.map.size,baseSize);
console.log(JSON.stringify({breedingGenerations:STABLE_LIMIT,registered:restored.horses.length,ownedM,ownedF,restoredTotal:restored.db.map.size,saveBytes:Buffer.byteLength(JSON.stringify(stable)),engineVersion:VERSION,negativeTestsPassed:8}));

let collection=emptyCollection(),cv=collectionView(db,emptyStable(),collection);
assert.equal(cv.unlocked.length,0);assert.equal(cv.total,27);assert.equal(new Set(ACHIEVEMENTS.map(a=>a[0])).size,27);
let lastCareer;
for(let i=0;i<150;i++){
 const a=db.sires[(i*17)%db.sires.length],b=db.dams[(i*29)%db.dams.length];
 lastCareer=simulate(makeFoal(db,a.id,b.id,'記録馬'+i,'collection-'+i));
 const result=recordCareer(db,emptyStable(),collection,lastCareer);
 assert(result.added);collection=result.collection;cv=result.view;
}
assert.equal(cv.careers,150);assert(cv.unlocked.includes('first-career'));assert(cv.unlocked.includes('first-win'));assert(cv.unlocked.includes('hundred-careers'));assert(cv.hall.length<=HALL_LIMIT);
assert.deepEqual(cv,collectionView(db,emptyStable(),JSON.parse(JSON.stringify(collection))));
const duplicate=recordCareer(db,emptyStable(),collection,lastCareer);assert.equal(duplicate.added,false);assert.equal(duplicate.view.careers,150);
for(let i=1;i<cv.hall.length;i++){const a=cv.hall[i-1],b=cv.hall[i];assert(((b.g1+(b.jpn1||0))-(a.g1+(a.jpn1||0))||b.graded-a.graded||b.wins-a.wins||a.starts-b.starts||a.order-b.order)<=0);}
const parent=restored.horses[4],a=parent.sex==='M'?parent:sire,b=parent.sex==='F'?parent:dam;
const descendant=simulate(makeFoal(restored.db,a.id,b.id,'六世代の記録','collection-descendant'));
const savedDescendant=recordCareer(db,stable,collection,descendant);
assert(savedDescendant.view.unlocked.includes('breeder'));assert(savedDescendant.view.unlocked.includes('five-generations'));
assert.equal(savedDescendant.collection.records.at(-1).ancestry.length,5);
const afterReplacement=collectionView(db,emptyStable(),savedDescendant.collection);
assert.equal(afterReplacement.careers,151);assert.deepEqual(afterReplacement.hall,savedDescendant.view.hall);
assert.throws(()=>collectionView(db,emptyStable(),{...collection,records:[...collection.records,collection.records[0]]}),/Duplicate/);
assert.throws(()=>collectionView(db,emptyStable(),{...collection,engineVersion:'invalid'}),/Unsupported/);
assert.throws(()=>collectionView(db,emptyStable(),{...collection,records:[{...collection.records[0],sireId:'unknown'}]}),/Invalid pairing/);
const altered=structuredClone(lastCareer);altered.summary.wins++;
assert.throws(()=>recordCareer(db,emptyStable(),collection,altered),/replay mismatch/);
console.log(JSON.stringify({collectionCareers:151,achievementTypes:ACHIEVEMENTS.length,unlockedInSample:savedDescendant.view.unlocked.length,hallEntries:savedDescendant.view.hall.length,duplicateIgnored:true,ancestrySnapshotRestored:true,legacyStableVersion:VERSION}));

const legacyCareer=simulate(makeFoal(db,sire.id,dam.id,'旧版試験','legacy-fixture',LEGACY_VERSION));
assert.equal(legacyCareer.version,LEGACY_VERSION);assert(!('modelVersion' in legacyCareer.foal));assert(!('margin' in legacyCareer.races[0]));
const legacyEntry={id:'bred-1',name:legacyCareer.foal.name,sireId:sire.id,damId:dam.id,seed:legacyCareer.foal.seed};
const legacyStable={schemaVersion:1,engineVersion:LEGACY_VERSION,entries:[legacyEntry]};
const old=restoreStable(db,legacyStable);assert.deepEqual(old.horses[0].career,legacyCareer.summary);
const parentOld=old.horses[0],s=parentOld.sex==='M'?parentOld:sire,d=parentOld.sex==='F'?parentOld:dam;
const oldChild=simulate(makeFoal(old.db,s.id,d.id,'旧版の子','legacy-child',LEGACY_VERSION));
const legacyCollection={schemaVersion:1,engineVersion:LEGACY_VERSION,records:[{name:oldChild.foal.name,sireId:s.id,damId:d.id,seed:oldChild.foal.seed,ancestry:[legacyEntry]}]};
const before=collectionView(db,legacyStable,legacyCollection);
assert.equal(recordCareer(db,legacyStable,legacyCollection,oldChild).added,false);
const newChild=simulate(makeFoal(old.db,s.id,d.id,'新版の子','new-child'));
const mixed=registerRetired(db,legacyStable,newChild);
assert.equal(mixed.save.entries[0].version,LEGACY_VERSION);assert.equal(mixed.save.entries[1].version,VERSION);
assert.deepEqual(mixed.horses[0],old.horses[0]);
const updated=recordCareer(db,mixed.save,legacyCollection,newChild);
assert.equal(updated.view.careers,2);assert.equal(recordCareer(db,mixed.save,updated.collection,oldChild).added,false);
assert.deepEqual(collectionView(db,mixed.save,legacyCollection),before);
console.log(JSON.stringify({legacyMigration:true,mixedVersionReplay:true,oldCareerPreserved:true}));

let routeTrials=0,dualSurface=0,retiredBeforeDecision=0;
const routeCounts={};
for(let i=0;i<200;i++){
 const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'方針試験'+i,'route-'+i);
 const report=juvenileReport(f);
 if(new Set(report.races.map(x=>x.surface)).size===2)dualSurface++;
 if(report.retired)retiredBeforeDecision++;
 for(const route of availableRoutes(f)){
  const c=simulate({...f,routeChoice:route.id});
  assert.deepEqual(c.races.filter(x=>x.age===2),report.races);
  if(!report.retired){if(!c.summary.transfers.length){assert.equal(c.summary.route,route.id);assert(c.races.filter(x=>x.age>=3).every(x=>x.surface===route.surface));}}
  const targets=Object.values(route.targets).flatMap(x=>Object.values(x));
  routeCounts[route.id]=(routeCounts[route.id]||0)+c.races.filter(x=>x.age>=3&&targets.includes(x.name)).length;
  routeTrials++;
 }
 assert.throws(()=>simulate({...f,routeChoice:'not-a-route'}),/Invalid route/);
}
assert(Object.values(routeCounts).every(x=>x>0));
const manual=simulate({...makeFoal(db,sire.id,dam.id,'手動路線','manual-route'),routeChoice:'dirt-mile'});
const registered=registerRetired(db,emptyStable(),manual);
assert.equal(registered.save.entries[0].routeChoice,'dirt-mile');
assert.deepEqual(restoreStable(db,registered.save).horses[0].career,manual.summary);
const manualCollection=recordCareer(db,emptyStable(),emptyCollection(),manual);
assert.equal(manualCollection.collection.records[0].routeChoice,'dirt-mile');
assert.deepEqual(collectionView(db,emptyStable(),manualCollection.collection),manualCollection.view);
const prior=simulate(makeFoal(db,sire.id,dam.id,'v5','legacy-v5',V5_VERSION));
assert.equal(prior.version,V5_VERSION);assert(!('routeChoice' in prior.foal));
const priorStable={schemaVersion:1,engineVersion:V5_VERSION,entries:[{id:'bred-1',name:prior.foal.name,sireId:sire.id,damId:dam.id,seed:prior.foal.seed}]};
assert.deepEqual(restoreStable(db,priorStable).horses[0].career,prior.summary);
console.log(JSON.stringify({routeTrials,dualSurface,retiredBeforeDecision,routeCounts,manualRouteReplay:true,v5Replay:true}));

let localDebuts=0,demotions=0,comebacks=0,localWinners=0,exchangeWins=0,returns=0,localStarts=0,localGradeWins=0;
for(let i=0;i<10000;i++){
 const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'地方試験'+i,'local-'+i,VERSION,'auto','auto');
 const c=simulate(f),s=c.summary;
 if(s.originAffiliation==='local')localDebuts++;
 const drop=s.transfers.find(t=>t.reason.includes('登録抹消'));
 if(drop){demotions++;assert.equal(drop.from,'central');assert.equal(drop.to,'local');assert(!c.races.some(x=>x.affiliation==='central'&&x.finish===1&&x.age*12+x.month<drop.age*12+drop.month));if(c.races.some(x=>x.affiliation==='local'&&x.finish===1))comebacks++;}
 if(s.transfers.some(t=>t.from==='local'&&t.to==='central'))returns++;
 if(s.localWins)localWinners++;
 localStarts+=c.races.filter(x=>x.affiliation==='local').length;
 exchangeWins+=c.races.filter(x=>x.venue==='exchange'&&x.finish===1).length;localGradeWins+=s.jpnWins.地方重賞;
 for(const g of ['JpnI','JpnII','JpnIII','地方重賞'])assert.equal(s.jpnWins[g],c.races.filter(x=>x.grade===g&&x.finish===1).length);
 assert.equal(s.centralWins+s.localWins,s.wins);
 for(const x of c.races){assert(x.affiliation!=='local'||x.surface==='dirt');assert(['exchange','overseas'].includes(x.venue)||x.affiliation===x.venue);assert(!x.grade.startsWith('Jpn')||x.venue==='exchange');}
 assert(s.transfers.length<=2);
}
assert(localDebuts>0&&demotions>0&&comebacks>0&&returns>0&&localGradeWins>0&&exchangeWins>0);
const localFoal=makeFoal(db,sire.id,dam.id,'地方生え抜き','local-save',VERSION,'local-middle','local');
const localCareer=simulate(localFoal);assert.equal(localCareer.summary.originAffiliation,'local');
assert(availableRoutes(localFoal).every(x=>x.surface==='dirt'));
assert.throws(()=>simulate({...localFoal,routeChoice:'classic'}),/Invalid route for affiliation/);
const lsave=registerRetired(db,emptyStable(),localCareer);assert.equal(lsave.save.entries[0].startChoice,'local');assert.deepEqual(restoreStable(db,lsave.save).horses[0].career,localCareer.summary);
const lcollection=recordCareer(db,emptyStable(),emptyCollection(),localCareer);assert.equal(lcollection.collection.records[0].startChoice,'local');assert.deepEqual(collectionView(db,emptyStable(),lcollection.collection),lcollection.view);
const old6=simulate(makeFoal(db,sire.id,dam.id,'旧v6','old6',V6_VERSION,'dirt-mile'));assert.equal(old6.version,V6_VERSION);assert(!('startChoice' in old6.foal));
console.log(JSON.stringify({localTrials:10000,localDebuts,demotions,comebacks,returns,localWinners,exchangeWins,localStarts,localGradeWins,localSave:true,v6Replay:true}));

const regionalStats={};let regionalTrials=0,awayTrials=0,regionalCrownEntries=0;
for(const region of REGIONS){
 const stats={starts:0,homeStarts:0,awayStarts:0,tracks:new Set(),regionalStarts:0};
 for(let i=0;i<200;i++){
  const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'地区試験'+i,region.id+'-'+i,VERSION,region.id==='south-kanto'?'south-kanto-classic':'regional-classic','local',region.id);
  const c=simulate(f);assert.equal(c.summary.homeRegion,region.id);
  assert.deepEqual(c.races.filter(x=>x.age===2),juvenileReport(f).races);
  assert.equal(c.summary.awayStarts,c.races.filter(x=>x.away).length);
  for(const x of c.races){
   stats.starts++;if(x.venue==='local'){assert.equal(x.region,region.id);assert(region.tracks.includes(x.track));assert(region.distances.includes(x.distance));stats.homeStarts++;stats.tracks.add(x.track);}
   if(x.away){assert.equal(x.venue,'exchange');assert.equal(x.affiliation,'local');assert.notEqual(x.region,region.id);stats.awayStarts++;}
   if(x.name.startsWith('南関東')){assert.equal(region.id,'south-kanto');assert.equal(x.age,3);stats.regionalStarts++;}
   if(['地区春季三冠','地区初夏三冠','地区秋季三冠'].includes(x.name)){assert.equal(x.age,3);assert.equal(x.region,region.id);stats.regionalStarts++;}
  }regionalTrials++;
 }
 assert(stats.homeStarts>0&&stats.regionalStarts>0);assert.equal(stats.tracks.size,region.tracks.length);
 awayTrials+=stats.awayStarts;regionalCrownEntries+=stats.regionalStarts;
 regionalStats[region.id]={...stats,tracks:[...stats.tracks]};
}
assert(awayTrials>0);
const regionFoal=makeFoal(db,sire.id,dam.id,'南関東試験','region-save',VERSION,'south-kanto-classic','local','south-kanto');
const regionCareer=simulate(regionFoal),regionSave=registerRetired(db,emptyStable(),regionCareer);
assert.equal(regionSave.save.entries[0].regionChoice,'south-kanto');assert.deepEqual(restoreStable(db,regionSave.save).horses[0].career,regionCareer.summary);
const regionCollection=recordCareer(db,emptyStable(),emptyCollection(),regionCareer);assert.deepEqual(collectionView(db,emptyStable(),regionCollection.collection),regionCollection.view);
assert.throws(()=>simulate({...regionFoal,regionChoice:'kochi'}),/Invalid route/);
assert.throws(()=>simulate({...regionFoal,routeChoice:'auto',regionChoice:'unknown'}),/Invalid region/);
const v7=simulate(makeFoal(db,sire.id,dam.id,'v7','legacy-v7',V7_VERSION,'local-middle','local'));
assert.equal(v7.version,V7_VERSION);assert(!('regionChoice' in v7.foal));
const v7save={schemaVersion:1,engineVersion:V7_VERSION,entries:[{id:'bred-1',name:v7.foal.name,sireId:sire.id,damId:dam.id,seed:v7.foal.seed,routeChoice:'local-middle',startChoice:'local'}]};
assert.deepEqual(restoreStable(db,v7save).horses[0].career,v7.summary);
console.log(JSON.stringify({regionalTrials,awayTrials,regionalCrownEntries,regionalStats,regionalSave:true,v7Replay:true}));

let overseasTrials=0,overseasEntries=0,overseasWins=0,autoEntries=0;const countries={},worldRoutes={};
for(let i=0;i<3000;i++){
 const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'海外試験'+i,'world-'+i);
 for(const choice of ['auto','world-turf','world-mile','world-dirt']){
  const c=simulate({...f,routeChoice:choice}),s=c.summary;
  let domesticTop=0,prev=-Infinity,after=-Infinity;const byYear={};
  for(const x of c.races){
   const t=x.age*12+x.month;assert(t>=after);
   if(x.venue==='overseas'){
    assert(x.age>=4&&domesticTop>=1&&t-prev>=3);
    assert.equal(x.grade,'G1');assert(OVERSEAS.some(r=>r.name===x.name&&r.country===x.country&&r.track===x.track&&r.surface===x.surface&&r.distance===x.distance));
    assert(Math.abs(x.distance-f.preferredDistance)<=600);assert((byYear[x.age]=(byYear[x.age]||0)+1)<=2);
    after=t+3;overseasEntries++;if(choice==='auto')autoEntries++;countries[x.country]=(countries[x.country]||0)+1;worldRoutes[choice]=(worldRoutes[choice]||0)+1;
    if(x.finish===1)overseasWins++;
   }else if(x.finish===1&&['G1','JpnI'].includes(x.grade))domesticTop++;
   prev=t;
  }
  assert.equal(s.overseasStarts,c.races.filter(x=>x.venue==='overseas').length);
  assert.equal(s.overseasWins,c.races.filter(x=>x.venue==='overseas'&&x.finish===1).length);
  assert.equal(careerMilestones(c).worldWin,s.overseasWins>0);
  overseasTrials++;
 }
}
assert(overseasEntries>0&&overseasWins>0&&autoEntries>0);assert(['world-turf','world-mile','world-dirt'].every(k=>worldRoutes[k]>0));
const old8=simulate(makeFoal(db,sire.id,dam.id,'旧版v8','v8-replay',V8_VERSION,'local-middle','local','kochi'));
assert.equal(old8.version,V8_VERSION);assert(!('overseasStarts' in old8.summary));
const old8save={schemaVersion:1,engineVersion:V8_VERSION,entries:[{id:'bred-1',name:old8.foal.name,sireId:sire.id,damId:dam.id,seed:old8.foal.seed,routeChoice:'local-middle',startChoice:'local',regionChoice:'kochi'}]};
assert.deepEqual(restoreStable(db,old8save).horses[0].career,old8.summary);
const fx={summary:{originAffiliation:'local',transfers:[]},races:[{age:4,month:4,grade:'JpnI',venue:'exchange',affiliation:'local',finish:1,margin:5}]};
assert(careerMilestones(fx).localHero&&careerMilestones(fx).dominant);assert(!careerMilestones(fx).worldWin);
const drop={summary:{originAffiliation:'central',transfers:[{age:3,month:10,reason:'中央登録抹消・地方へ転籍'}]},races:[{age:4,month:1,grade:'地方C',affiliation:'local',finish:1},{age:5,month:7,grade:'JpnI',venue:'exchange',affiliation:'local',finish:1}]};
assert(careerMilestones(drop).localRescue&&careerMilestones(drop).localUpset);
assert(!careerMilestones({...drop,races:[{...drop.races[1],age:2}]}).localUpset);
console.log(JSON.stringify({overseasTrials,overseasEntries,overseasWins,autoEntries,countries,worldRoutes,v8Replay:true,milestoneFixtures:true}));

const facts=[['春季開幕王座',4,'阪神',2000],['春季長距離杯',5,'京都',3200],['若駒ダービー',5,'東京',2400],['秋季マイル杯',11,'京都',1600],['若駒ダート第一冠',4,'大井',1800],['若駒ダート優駿',6,'大井',2000],['若駒ダート王座',10,'大井',2000],['交流短距離王座',11,'金沢',1400]];
for(const [name,month,track,distance] of facts){const q=PROGRAMME.find(x=>x.name===name);assert(q);assert.deepEqual([q.month,q.track,q.distance],[month,track,distance]);}
const legacy9=simulate(makeFoal(db,sire.id,dam.id,'旧v9','old9',V9_VERSION,'world-dirt'));assert.equal(legacy9.version,V9_VERSION);
const save9={schemaVersion:1,engineVersion:V9_VERSION,entries:[{id:'bred-1',name:legacy9.foal.name,sireId:sire.id,damId:dam.id,seed:legacy9.foal.seed,routeChoice:'world-dirt',startChoice:'central',regionChoice:'auto'}]};
assert.deepEqual(restoreStable(db,save9).horses[0].career,legacy9.summary);
let programmeTrials=0,juvenileG1=0,centralTrackStarts=0;const eventCounts={};
for(let i=0;i<3000;i++){
 const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'番組試験'+i,'programme-'+i),c=simulate(f);
 for(const x of c.races){if(x.venue==='central'){assert(x.track);centralTrackStarts++;}if(x.age===2&&['G1','JpnI'].includes(x.grade))juvenileG1++;
 const q=PROGRAMME.find(q=>q.name===x.name&&q.displayName&&q.venue===x.venue);if(q){assert.equal(x.month,q.month);assert.equal(x.track,q.track);assert.equal(x.distance,q.distance);assert(x.age>=q.min&&(!q.max||x.age<=q.max)&&(!q.sex||q.sex===f.sex));assert.equal(x.displayName,q.displayName);eventCounts[x.displayName]=(eventCounts[x.displayName]||0)+1;}}
 programmeTrials++;
}
assert(juvenileG1>0&&centralTrackStarts>0);console.log(JSON.stringify({programmeTrials,juvenileG1,centralTrackStarts,eventCounts,v9Replay:true}));

const qrace=PROGRAMME.find(x=>x.name==='春のクラシック');
const state={age:3,money:100,rights:[],cutoff:1500,affiliation:'central',sex:'M',surface:'turf'};
assert.equal(entryDecision(qrace,state),'excluded');
assert.equal(entryDecision(qrace,{...state,rights:[qrace.name]}),'priority');
assert.equal(entryDecision(qrace,{...state,money:1500}),'earnings');
assert.equal(entryDecision(qrace,{...state,money:1500,age:4}),'ineligible');
assert.equal(entryDecision(qrace,{...state,money:1500,rights:[qrace.name]}),'priority');
assert.equal(earnedMoney('G2',3),0);assert(earnedMoney('G2',2)>0);
assert.equal(classForMoney(400),'1勝クラス');assert.equal(classForMoney(900),'2勝クラス');assert.equal(classForMoney(1500),'3勝クラス');
let trials=0,rights=0,priorityStarts=0,moneyStarts=0,failedTrialMoneyStarts=0,exclusions=0,laps=0,dominant=0;const styles=new Set();
for(let i=0;i<3000;i++){
 const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'選考試験'+i,'entry-'+i);
 const c=simulate({...f,routeChoice:f.sex==='F'?'filly':'classic'});
 let grants=new Set(),prevAge=0,prevAffiliation=null;
 for(const x of c.races){
  if(x.age!==prevAge||x.affiliation!==prevAffiliation)grants.clear();
  prevAge=x.age;prevAffiliation=x.affiliation;
  assert(['priority','earnings','class','海外招待'].includes(x.entryReason));
  if(x.entryReason==='priority'){assert(grants.has(x.name));grants.delete(x.name);priorityStarts++;}
  if(x.entryReason==='earnings'){assert(x.entryMoney>=x.entryCutoff);moneyStarts++;if(c.races.some(y=>y.age===x.age&&y.month<x.month&&y.trialFor===x.name&&!y.priorityEarned.includes(x.name)))failedTrialMoneyStarts++;}
  if(x.trialFor)trials++;
  for(const p of x.priorityEarned){grants.add(p);rights++;}
  assert.equal(x.earnedMoney,earnedMoney(x.grade,x.finish));
  assert.equal(x.lapDistances.reduce((a,b)=>a+b,0),x.distance);
  assert.equal(Math.round(x.lapTimes.reduce((a,b)=>a+b,0)*10),Math.round(x.finishTime*10));
  assert.equal(Math.round(x.lapTimes.slice(-3).reduce((a,b)=>a+b,0)*10),Math.round(x.final3f*10));
  assert.equal(x.positions.at(-1),x.finish);assert(x.positions.every(n=>n>=1&&n<=x.field));
  styles.add(x.style);laps++;if(x.finish===1&&x.margin>=5&&['G1','G2','G3','JpnI','JpnII','JpnIII','地方重賞'].includes(x.grade))dominant++;
 }
 exclusions+=c.summary.entryLog.length;
 assert.equal(c.summary.totalEarnings,c.races.reduce((a,x)=>a+x.earnedMoney,0));
}
assert(trials>0&&rights>0&&priorityStarts>0&&moneyStarts>0&&failedTrialMoneyStarts>0&&exclusions>0&&styles.size===4);
const legacy10=simulate(makeFoal(db,sire.id,dam.id,'旧v10','old10',V10_VERSION,'classic'));
assert.equal(legacy10.version,V10_VERSION);assert(!('earnings' in legacy10.summary));
const save10={schemaVersion:1,engineVersion:V10_VERSION,entries:[{id:'bred-1',name:legacy10.foal.name,sireId:sire.id,damId:dam.id,seed:legacy10.foal.seed,routeChoice:'classic',startChoice:'central',regionChoice:'auto'}]};
assert.deepEqual(restoreStable(db,save10).horses[0].career,legacy10.summary);
console.log(JSON.stringify({entryTrials:3000,trials,rights,priorityStarts,moneyStarts,failedTrialMoneyStarts,exclusions,laps,dominant,styles:[...styles],v10Replay:true}));

// Controlled counterfactuals: the same ability, field and random numbers,
// with only pace changed. Expected winners must actually change.
let pairedTrials=0,frontSlow=0,frontFast=0,closerSlow=0,closerFast=0;
const paceRng=rng('pace-counterfactual');
for(let i=0;i<10000;i++){
 const winRoll=paceRng(),rankRoll=paceRng(),strength=(paceRng()-.5)*30;
 for(const style of RUN_STYLES){
  const slow=paceResult(strength,style,'スロー',65,2000,16,winRoll,rankRoll);
  const fast=paceResult(strength,style,'ハイ',65,2000,16,winRoll,rankRoll);
  if(['逃げ','先行'].includes(style)){
   assert(slow.odds>=fast.odds);assert(slow.finish<=fast.finish);
   frontSlow+=Number(slow.finish===1);frontFast+=Number(fast.finish===1);
  }else{
   assert(fast.odds>=slow.odds);assert(fast.finish<=slow.finish);
   closerSlow+=Number(slow.finish===1);closerFast+=Number(fast.finish===1);
  }
  pairedTrials++;
 }
}
assert(frontSlow>frontFast&&closerFast>closerSlow);
assert(paceImpact('逃げ','ハイ',90,2400)>paceImpact('逃げ','ハイ',40,2400));
let paceCareers=0,paceRaces=0;const paceCounts={},narratives={};let paceDominant=0;
for(let i=0;i<1000;i++){
 const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'展開試験'+i,'pace-'+i);
 const c=simulate(f);assert.deepEqual(c,simulate(f));
 for(const x of c.races){
  assert.equal(x.style,c.summary.runningStyle);
  assert.equal(x.paceEffect,paceImpact(x.style,x.pace,f.stats.stamina,x.distance));
  assert(PACES.includes(x.pace));assert(Number.isInteger(x.leaders)&&x.leaders>=0&&x.leaders<=x.field);
  assert(x.narrative);assert.equal(x.positions.at(-1),x.finish);assert(x.positions.every(n=>n>=1&&n<=x.field));
  assert.equal(Math.round(x.lapTimes.reduce((a,b)=>a+b,0)*10),Math.round(x.finishTime*10));
  paceCounts[x.pace]=(paceCounts[x.pace]||0)+1;narratives[x.narrative]=(narratives[x.narrative]||0)+1;
  if(x.finish===1&&x.margin>=5&&['G1','G2','G3','JpnI','JpnII','JpnIII','地方重賞'].includes(x.grade))paceDominant++;
  paceRaces++;
 }paceCareers++;
}
assert.equal(Object.keys(paceCounts).length,3);
const old11=simulate(makeFoal(db,sire.id,dam.id,'旧v11','old11',V11_VERSION,'classic'));
assert.equal(old11.version,V11_VERSION);assert(!('runningStyle' in old11.summary));
const save11={schemaVersion:1,engineVersion:V11_VERSION,entries:[{id:'bred-1',name:old11.foal.name,sireId:sire.id,damId:dam.id,seed:old11.foal.seed,routeChoice:'classic',startChoice:'central',regionChoice:'auto'}]};
assert.deepEqual(restoreStable(db,save11).horses[0].career,old11.summary);
console.log(JSON.stringify({pairedTrials,frontSlow,frontFast,closerSlow,closerFast,paceCareers,paceRaces,paceCounts,narratives,paceDominant,v11Replay:true}));

// Compare identical horses and random rolls with only one race-day factor changed.
const baseFoal=makeFoal(db,sire.id,dam.id,'適性試験','condition-fixture');
const good={...baseFoal,stats:{...baseFoal.stats,temperament:95,turf:90,dirt:40,wet:95},preferredDistance:2000};
const poor={...good,stats:{...good.stats,temperament:30,wet:30}};
const tt=individualTraits(good),pt=individualTraits(poor);
assert.deepEqual(tt,individualTraits(good));assert(tt.gate>pt.gate&&tt.consistency>pt.consistency);
const race={surface:'turf',distance:2000};
assert(aptitudeEffect(good,race,'重').ground>aptitudeEffect(poor,race,'重').ground);
assert(aptitudeEffect(good,race,'良').ground===0);
assert(aptitudeEffect(good,race,'良').surface>aptitudeEffect(good,{...race,surface:'dirt'},'良').surface);
assert(aptitudeEffect(good,race,'良').distance>aptitudeEffect(good,{...race,distance:3200},'良').distance);
assert(dayCondition(tt,0,4,.9).form>dayCondition(tt,50,1,.9).form);
let incidentPairs=0,goodDelays=0,poorDelays=0,goodSettles=0,poorSettles=0,cleanWins=0,incidentWins=0;
const ir=rng('incident-counterfactual');
for(let i=0;i<10000;i++){
 const gate=ir(),settle=ir(),roll=ir(),rank=ir();
 const a=raceIncidents(tt,'逃げ','スロー',2400,gate,settle),b=raceIncidents(pt,'逃げ','スロー',2400,gate,settle);
 goodDelays+=Number(a.delay);poorDelays+=Number(b.delay);goodSettles+=Number(a.unsettled);poorSettles+=Number(b.unsettled);
 assert(!a.delay||b.delay);assert(!a.unsettled||b.unsettled);
 const apt=aptitudeEffect(good,race,'良'),clean={gatePenalty:0,settlePenalty:0};
 const cleanResult=paceResult(adjustedStrength(0,apt,0,clean),'逃げ','平均',65,2000,16,roll,rank);
 const eventResult=paceResult(adjustedStrength(0,apt,0,b),'逃げ','平均',65,2000,16,roll,rank);
 assert(cleanResult.finish<=eventResult.finish);cleanWins+=Number(cleanResult.finish===1);incidentWins+=Number(eventResult.finish===1);incidentPairs++;
}
assert(poorDelays>goodDelays&&poorSettles>goodSettles&&cleanWins>incidentWins);
let conditionCareers=0,conditionRaces=0,delays=0,settling=0;const formCounts={};
for(let i=0;i<1000;i++){
 const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'気性試験'+i,'condition-'+i),c=simulate(f);
 assert.deepEqual(c.summary.traits,individualTraits(f));
 assert.deepEqual(c,simulate(f));
 for(const x of c.races){
  assert.deepEqual(x.aptitude,aptitudeEffect(f,x,x.condition,c.summary.traits));
  assert(x.formEffect>=-10&&x.formEffect<=9);
  assert.equal(x.incidents.delay,x.incidents.gatePenalty<0);
  assert.equal(x.incidents.unsettled,x.incidents.settlePenalty<0);
  assert(x.narrative.includes('出遅れ')===x.incidents.delay);assert(x.narrative.includes('折り合いを欠く')===x.incidents.unsettled);
  assert.equal(x.positions.at(-1),x.finish);
  assert.equal(Math.round(x.lapTimes.reduce((a,b)=>a+b,0)*10),Math.round(x.finishTime*10));
  delays+=Number(x.incidents.delay);settling+=Number(x.incidents.unsettled);formCounts[x.conditionLabel]=(formCounts[x.conditionLabel]||0)+1;conditionRaces++;
 }conditionCareers++;
}
assert(delays>0&&settling>0&&Object.keys(formCounts).length===5);
const old12=simulate(makeFoal(db,sire.id,dam.id,'旧v12','old12',V12_VERSION,'classic'));
assert.equal(old12.version,V12_VERSION);assert(!('traits' in old12.summary));
const save12={schemaVersion:1,engineVersion:V12_VERSION,entries:[{id:'bred-1',name:old12.foal.name,sireId:sire.id,damId:dam.id,seed:old12.foal.seed,routeChoice:'classic',startChoice:'central',regionChoice:'auto'}]};
assert.deepEqual(restoreStable(db,save12).horses[0].career,old12.summary);
console.log(JSON.stringify({incidentPairs,goodDelays,poorDelays,goodSettles,poorSettles,cleanWins,incidentWins,conditionCareers,conditionRaces,delays,settling,formCounts,v12Replay:true}));

const peakTypes=['早熟','早め','遅め','晩成'];
for(const type of peakTypes){
 const p=growthProfile({...baseFoal,growth:type});
 assert.equal(growthAt(p,p.peak).effect,0);assert.equal(growthAt(p,p.peak).stage,'全盛期');
 assert(growthAt(p,p.peak-12).effect<0);
 assert.equal(growthAt(p,p.peak+p.plateau).effect,0);
 assert(growthAt(p,p.peak+p.plateau+12).effect<0);
 assert.equal(growthAt(p,p.peak+p.plateau+12).stage,'衰え');
}
assert(growthAt(GROWTH_CURVES['早熟'],39).effect>growthAt(GROWTH_CURVES['晩成'],39).effect);
assert(growthAt(GROWTH_CURVES['晩成'],75).effect>growthAt(GROWTH_CURVES['早熟'],75).effect);
const trainArgs={t:45,restUntil:0,injuryUntil:0,fatigue:15,monthsSinceRace:3};
const ready=trainingMonth({fitness:80,recovery:0},trainArgs);
const pasture=trainingMonth({fitness:80,recovery:0},{...trainArgs,fatigue:40});
const rehab=trainingMonth({fitness:80,recovery:8},{...trainArgs,injuryUntil:49,restUntil:49});
assert.equal(ready.mode,'通常調教');assert.equal(pasture.mode,'放牧');assert.equal(rehab.mode,'療養');assert(ready.effect>rehab.effect);assert(pasture.fatigue<40);
let developmentCareers=0,developmentMonths=0,comebackRaces=0,comebackWins=0,declineRetirements=0,lateFirstG1=0,injuryCount=0;
const activityCounts={},growthCounts={};
for(let i=0;i<2000;i++){
 const f=makeFoal(db,db.sires[i*7%db.sires.length].id,db.dams[i*11%db.dams.length].id,'成長試験'+i,'growth-'+i),c=simulate(f),s=c.summary;
 const profile=growthProfile(f);assert.deepEqual(s.growthProfile,profile);
 if(i<100)assert.deepEqual(c,simulate(f));
 const starts=new Map(c.races.map(x=>[x.age*12+x.month,x]));let lastMonth=24;
 for(const m of s.development){
  const t=m.age*12+m.month;assert.equal(t,lastMonth+1);lastMonth=t;
  assert(m.fitness>=50&&m.fitness<=100);assert(m.fatigue>=0);assert(m.recovery>=0&&m.recovery<=8);
  const g=growthAt(profile,t);assert.equal(m.stage,g.stage);assert.equal(m.growth,g.effect);
  const x=starts.get(t);assert.equal(Boolean(x),['出走','復帰戦'].includes(m.activity));
  if(x){assert.equal(x.growthEffect,m.growth);assert.equal(x.growthStage,m.stage);assert.equal(x.fitness,m.fitness);assert.equal(x.returning,m.activity==='復帰戦');}
  activityCounts[m.activity]=(activityCounts[m.activity]||0)+1;growthCounts[m.stage]=(growthCounts[m.stage]||0)+1;developmentMonths++;
 }
 assert.equal(s.injuryLog.length,s.injuryEvents);
 for(const event of s.injuryLog){
  const t=event.age*12+event.month;
  assert(starts.has(t));injuryCount++;
  if(event.returnMonth===null){assert.equal(c.races.at(-1).age*12+c.races.at(-1).month,t);continue;}
  assert(event.returnMonth-t>=3&&event.returnMonth-t<=6);
  assert(!c.races.some(x=>x.age*12+x.month>t&&x.age*12+x.month<event.returnMonth));
  const next=c.races.find(x=>x.age*12+x.month>t);if(next)assert(next.returning);
 }
 assert.equal(s.comebacks,c.races.filter(x=>x.returning).length);
 comebackRaces+=s.comebacks;comebackWins+=c.races.filter(x=>x.returning&&x.finish===1).length;
 declineRetirements+=Number(s.retirementReason==='能力の衰えによる引退');
 const first=c.races.find(x=>x.grade==='G1'&&x.finish===1);
 if(f.growth==='晩成'&&first&&first.age>=6)lateFirstG1++;
 developmentCareers++;
}
assert(comebackRaces>0&&comebackWins>0&&injuryCount>0&&activityCounts['療養']>0&&activityCounts['放牧']>0&&growthCounts['衰え']>0);
const old13=simulate(makeFoal(db,sire.id,dam.id,'旧v13','old13',V13_VERSION,'classic'));
assert.equal(old13.version,V13_VERSION);assert(!('development' in old13.summary));
const save13={schemaVersion:1,engineVersion:V13_VERSION,entries:[{id:'bred-1',name:old13.foal.name,sireId:sire.id,damId:dam.id,seed:old13.foal.seed,routeChoice:'classic',startChoice:'central',regionChoice:'auto'}]};
assert.deepEqual(restoreStable(db,save13).horses[0].career,old13.summary);
console.log(JSON.stringify({developmentCareers,developmentMonths,activityCounts,growthCounts,comebackRaces,comebackWins,declineRetirements,lateFirstG1,injuryCount,v13Replay:true}));
