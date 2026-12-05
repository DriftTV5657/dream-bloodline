export const PREF_KEY="dream-bloodline.rebuild.audio.v1";
export const AUDIO_DEFAULTS=Object.freeze({sfxOn:true,bgmOn:true,voiceOn:true,sfxVolume:65,bgmVolume:25,voiceVolume:80});
export function normalizeAudio(value){
 const out={...AUDIO_DEFAULTS};for(const [k,v] of Object.entries(out)){const x=value?.[k];if(typeof v==="boolean"){if(typeof x==="boolean")out[k]=x;}else if(typeof x==="number"&&Number.isFinite(x))out[k]=Math.max(0,Math.min(100,Math.round(x)));}return out;
}
export function readAudio(storage){try{return normalizeAudio(JSON.parse(storage.getItem(PREF_KEY)));}catch{return {...AUDIO_DEFAULTS};}}
export function writeAudio(storage,value){try{storage.setItem(PREF_KEY,JSON.stringify(normalizeAudio(value)));return true;}catch{return false;}}
export function paginate(rows,page=0,size=20){if(!Number.isInteger(size)||size<1)throw Error("invalid page size");const pages=Math.max(1,Math.ceil(rows.length/size)),index=Math.max(0,Math.min(pages-1,Number.isInteger(page)?page:0));return {rows:rows.slice(index*size,(index+1)*size),page:index,pages,total:rows.length};}
export function collectionProgress(save){
 const hs=save.collection.horses,counts={produced:hs.length,winners:0,starts:0,wins:0,g1:0,graded:0,hall:0,breeding:0,generations:0};
 for(const h of hs){counts.winners+=Number(h.career.wins>0);counts.starts+=h.career.starts;counts.wins+=h.career.wins;counts.g1+=h.career.g1Wins;counts.graded+=h.history.filter(r=>r.finish===1&&["G1","G2","G3","Jpn1","Jpn2","Jpn3","LOCAL"].includes(r.grade)).length;counts.hall+=Number(!!h.hall);counts.breeding+=Number(h.status==="breeding");counts.generations=Math.max(counts.generations,h.generation);}
 return counts;
}
export function savedSiblings(save,sireId,damId,exclude=null){return save.collection.horses.filter(h=>h.sireId===sireId&&h.damId===damId&&h.id!==exclude);}
