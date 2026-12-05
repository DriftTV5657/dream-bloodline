import assert from "node:assert/strict";
import {EVENT_THEMES,themeFor,themeClass,eventDecoration} from "../preview/event-themes.mjs";
import {seriesCalendar} from "../engine/series.mjs";
import {internationalCalendar,japanRoadCalendar} from "../engine/international.mjs";
import {exchangeCalendar} from "../engine/local.mjs";
import {racePresentation,victoryPresentation} from "../preview/presentation.mjs";
import {sceneMarkup} from "../preview/scenes.mjs";
import {stickerPath} from "../preview/stickers.mjs";
const events=new Map();
for(let age=2;age<=9;age++)for(const registry of ["JRA","NAR"]){
 for(const r of [...seriesCalendar(age,registry),...exchangeCalendar(age,registry),...internationalCalendar(age,registry),...japanRoadCalendar(age,registry)]){
  if(["G1","Jpn1"].includes(r.grade))events.set(r.eventId,r);
 }
}
const all=new Set([0,1,2,3,4]);
for(const [id,r] of events){
 const t=themeFor(r);assert.ok(t);assert.equal(t.id,id);
 assert.equal(themeFor({...r,grade:"G2"}),null);
 assert.ok(themeClass(r).startsWith("event-theme theme-"));
 const preview={...r,popularity:5,finish:1};
 const frames=racePresentation(preview);
 assert.deepEqual(frames,racePresentation({...preview,finish:10}));
 assert.ok(frames.some(f=>f.detail.includes(t.line)));
 assert.deepEqual(racePresentation(preview,{speed:8}),[]);
 assert.deepEqual(racePresentation(preview,{enabled:false}),[]);
 assert.deepEqual(racePresentation(preview,{mode:"simple"}),[]);
 assert.equal(victoryPresentation({...preview,finish:2}),null);
 for(const art of ["crest","gate","gallop","stretch","portrait","trophy","crowns","world","first"]){
  for(let i=0;i<5;i++){
   const svg=sceneMarkup(art,{race:r,surface:r.surface,profile:{original:i},available:all});
   assert.ok(svg.includes("motif-"+t.motif));
   assert.ok(svg.includes(stickerPath(i)));
   assert.ok(svg.indexOf("event-decoration")<svg.indexOf("<image"));
   assert.ok(!svg.includes("scale(-1"));
   assert.ok(svg.includes("xMidYMid meet"));
  }
 }
 assert.ok(!sceneMarkup("photo",{race:r,available:all}).includes("event-decoration"));
 assert.ok(!sceneMarkup("crest",{race:null,available:all}).includes("event-decoration"));
}
assert.equal(themeFor({eventId:"unknown",grade:"G1"}),null);
assert.equal(themeClass({eventId:"unknown",grade:"G1"}),"");
assert.equal(eventDecoration({eventId:"unknown",grade:"G1"},320,160),"");
assert.equal(eventDecoration({eventId:"filly-1",grade:"G3"},320,160),"");
assert.equal(themeFor({eventId:"filly-1",grade:"G1"}).motif,"petal");
assert.equal(themeFor({eventId:"classic-2",grade:"G1"}).motif,"laurel");
assert.equal(themeFor({eventId:"autumn-3",grade:"G1"}).motif,"snow");
console.log({calendarEvents:events.size,definedThemes:Object.keys(EVENT_THEMES).length,motifs:new Set(Object.values(EVENT_THEMES).map(t=>t.motif)).size});
