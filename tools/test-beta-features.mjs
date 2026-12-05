import assert from "node:assert/strict";
import {readAudio,writeAudio,AUDIO_DEFAULTS,PREF_KEY,paginate,collectionProgress,savedSiblings} from "../preview/beta-features.mjs";
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
assert.deepEqual(readAudio(storage),AUDIO_DEFAULTS);writeAudio(storage,{sfxVolume:37,voiceOn:false,bgmVolume:101});assert.equal(readAudio(storage).sfxVolume,37);assert.equal(readAudio(storage).voiceOn,false);assert.equal(readAudio(storage).bgmVolume,100);db.set(PREF_KEY,"bad");assert.deepEqual(readAudio(storage),AUDIO_DEFAULTS);
const rows=Array.from({length:41},(_,i)=>i);assert.equal(paginate(rows,99).page,2);assert.deepEqual(paginate(rows,2).rows,[40]);assert.equal(paginate([],5).pages,1);
const horse={id:"a",sireId:"s",damId:"d",generation:2,status:"breeding",hall:true,career:{starts:3,wins:2,g1Wins:1},history:[{finish:1,grade:"G1"},{finish:1,grade:"G2"}]};const save={collection:{horses:[horse]}};assert.equal(collectionProgress(save).graded,2);assert.equal(collectionProgress(save).generations,2);assert.equal(savedSiblings(save,"s","d").length,1);assert.equal(savedSiblings(save,"s","d","a").length,0);
console.log("beta feature checks passed");
