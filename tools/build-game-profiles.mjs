// Deterministic fictional gameplay attributes, not measured horse characteristics.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const version='fictional-v1';
function random(id,field){
 let h=2166136261;
 for(const c of version+'|'+id+'|'+field){h^=c.codePointAt(0);h=Math.imul(h,16777619);}
 h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
 return (h>>>0)/4294967296;
}
function profile(id){
 const roll=(k,min,max)=>min+Math.floor(random(id,k)*(max-min+1));
 const distance=[1000,1200,1400,1600,1800,2000,2200,2400,2600,3000,3200][roll('distance',0,10)];
 return {id,origin:'fictional_game_balance',speed:roll('speed',45,85),stamina:roll('stamina',45,85),power:roll('power',45,85),temperament:roll('temperament',40,85),durability:roll('durability',45,85),turf:roll('turf',35,95),dirt:roll('dirt',35,95),wet:roll('wet',35,95),preferredDistance:distance,growth:['早熟','早め','遅め','晩成'][roll('growth',0,3)]};
}
if(process.argv.includes('--self-test')){
 const a=profile('a');assert.deepEqual(a,profile('a'));assert.notDeepEqual(a,profile('b'));assert.equal(a.origin,'fictional_game_balance');assert([1000,1200,1400,1600,1800,2000,2200,2400,2600,3000,3200].includes(a.preferredDistance));
 for(let i=0;i<10000;i++){const p=profile(String(i));assert(p.speed>=45&&p.speed<=85);assert(p.turf>=35&&p.turf<=95);assert(['早熟','早め','遅め','晩成'].includes(p.growth));}
 console.log('4 assertions and 10000 generated profile range tests passed');
}else{
 const reg=JSON.parse(readFileSync('review/generated/unified-registry.json','utf8'));
 if(reg.status!=='development_only_not_for_publication')throw Error('Development registry required');
 const profiles=reg.horses.map(h=>profile(h.id));
 const growthCounts={};for(const p of profiles)growthCounts[p.growth]=(growthCounts[p.growth]||0)+1;
 writeFileSync('review/generated/game-profiles.json',JSON.stringify({version,status:'fictional_draft_not_for_publication',note:'Seeded placeholders for engine testing; no historical horse performance claims. Not calibrated for release.',profiles})+'\n');
 console.log(JSON.stringify({profiles:profiles.length,growthCounts}));
}
