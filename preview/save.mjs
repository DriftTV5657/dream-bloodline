import {emptyCollection,validateCollection,produce,recordRetirement,registerBreeding} from "../engine/collection.mjs";
import {FIXTURES} from "./model.mjs";
export const SAVE_KEY="dream-bloodline.rebuild.preview.v1";
export const ACHIEVEMENTS=Object.freeze({
 "debut":["夢の第一歩","新馬デビュー"],"first-win":["はじめての栄光","初勝利"],"graded-win":["重賞への扉","重賞初勝利"],"g1-win":["頂点への到達","G1・Jpn1初勝利"],"three-g1-wins":["王者の証","G1級3勝"],"exceptional-g1":["無名からの伝説","規格外の才能でG1級制覇",true],"local-journey":["砂上の逆転劇","地方所属で交流G1級制覇"],"long-career":["終わりなき旅","20戦以上"],"classic-triple-crown":["三冠の血統","クラシック三冠"],"filly-triple-crown":["女王の戴冠","牝馬三冠"],"spring-triple-crown":["春の覇者","春古馬三冠"],"autumn-triple-crown":["秋の覇者","秋古馬三冠"],"dirt-triple-crown":["砂の三冠王","ダート三冠"],"dual-surface-champion":["二つの頂点","芝・ダート双方のG1制覇",true],"world-champion":["世界の頂点","海外G1制覇"],"next-generation":["父母の夢の続きを","自家生産馬を親にした産駒の引退"],"hall-of-fame":["永遠の名馬","G1級5勝以上"],"late-champion":["遅咲きの奇跡","晩成馬が5歳以降に初G1級勝利",true]
});
const contexts=new WeakMap();
export function bindReviewSave(s,founders){contexts.set(s,founders);return validateSave(s);}
export const saveFounders=s=>contexts.get(s)??FIXTURES;
const inherit=(from,to)=>{if(contexts.has(from))contexts.set(to,contexts.get(from));return to;};
const copy=x=>JSON.parse(JSON.stringify(x));
const ints=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function emptySave(){return {format:"dream-bloodline-preview",version:1,collection:emptyCollection(),favorites:[],title:null};}
export function validateSave(s){
 if(s?.format!=="dream-bloodline-preview"||s.version!==1||!Array.isArray(s.favorites)||!s.collection||s.collection.horses?.length>5000)throw Error("検証版専用セーブではありません");
 validateCollection(s.collection);
 const ids=new Set(s.collection.horses.map(h=>h.id)),founders=new Set(saveFounders(s).map(h=>h.id));
 const byId=new Map([...saveFounders(s),...s.collection.horses].map(h=>[h.id,h]));
 for(const h of s.collection.horses){
  if(founders.has(h.id)||!["retired","breeding"].includes(h.status)||![h.sireId,h.damId].every(id=>byId.has(id))||byId.get(h.sireId).sex!=="M"||byId.get(h.damId).sex!=="F")throw Error("保存馬の血統または状態が不正です");
  if(!ints(h.seed,0,4294967295)||!ints(h.optimalDistance,1000,3400)||!Number.isFinite(h.durability)||h.durability!==h.traits.durability||!["none","positive","negative","exceptional"].includes(h.mutation))throw Error("保存馬の能力が不正です");
  const c=h.career;
  if(!c||!Array.isArray(h.history)||h.history.length!==c.starts||h.history.length>100||!ints(c.wins,0,c.starts)||!ints(c.g1Wins,0,c.wins)||!ints(h.retirementAge,2,9)||!Array.isArray(h.achievements)||h.achievements.some(a=>!Object.hasOwn(ACHIEVEMENTS,a)))throw Error("競走記録が不正です");
  if(h.history.some((r,i)=>!ints(r.week,0,415)||!ints(r.age,2,9)||r.age!==2+Math.floor(r.week/52)||!ints(r.month,1,12)||!ints(r.fieldSize,2,20)||!ints(r.finish,1,r.fieldSize)||!ints(r.popularity,1,r.fieldSize)||!Number.isFinite(r.time)||!Number.isFinite(r.last3F)||typeof r.grade!=="string"||typeof r.raceName!=="string"&&r.raceName!==null||i>0&&r.week<=h.history[i-1].week))throw Error("レース履歴が不正です");
  if(c.wins!==h.history.filter(r=>r.finish===1).length||c.g1Wins!==h.history.filter(r=>r.finish===1&&["G1","Jpn1"].includes(r.grade)).length)throw Error("競走成績が一致しません");
 }
 if(new Set(s.favorites).size!==s.favorites.length||s.favorites.some(id=>!ids.has(id)))throw Error("お気に入りが不正です");
 if(s.title!==null&&!unlocked(s).includes(s.title))throw Error("称号が不正です");
 return s;
}
export function unlocked(s){return [...new Set(s.collection.horses.flatMap(h=>h.achievements??[]))].filter(id=>Object.hasOwn(ACHIEVEMENTS,id));}
export function parentPool(s){return [...saveFounders(s),...s.collection.horses.filter(h=>h.status==="breeding")];}
export function pedigreeLookup(s){const map=new Map([...saveFounders(s),...s.collection.horses].map(h=>[h.id,h]));return id=>map.get(id);}
export function saveRun(s,run){
 validateSave(s);
 const id=run.foal.id,c=run.career;
 const old=s.collection.horses.find(h=>h.id===id);
 if(old){if(old.seed!==run.seed||old.sireId!==run.sire.id||old.damId!==run.dam.id||old.name!==run.foal.name||JSON.stringify(old.history)!==JSON.stringify(c.history))throw Error("産駒IDの衝突");return s;}
 const produced=produce(s.collection,run.sire.id,run.dam.id,{seed:run.seed,id,name:run.foal.name,founders:saveFounders(s)});
 const h=produced.horses.at(-1);
 if(JSON.stringify(h.traits)!==JSON.stringify(run.foal.traits)||h.optimalDistance!==run.foal.optimalDistance)throw Error("血統・能力が一致しません");
 const retired=recordRetirement(produced,id,c);
 const achievements=[...c.achievements];
 if(h.generation>=2)achievements.push("next-generation");
 if(c.hallOfFame.eligible)achievements.push("hall-of-fame");
 const first=c.history.find(r=>r.finish===1&&["G1","Jpn1"].includes(r.grade));
 if(h.growthType==="late"&&first?.age>=5)achievements.push("late-champion");
 const collection={...retired,horses:retired.horses.map(x=>x.id===id?{...x,history:copy(c.history),achievements:[...new Set(achievements)],hall:c.hallOfFame.eligible,route:run.route}:x)};
 return validateSave(inherit(s,{...s,collection}));
}
export function favorite(s,id){validateSave(s);if(!s.collection.horses.some(h=>h.id===id))throw Error("保存馬が見つかりません");return validateSave(inherit(s,{...s,favorites:s.favorites.includes(id)?s.favorites.filter(x=>x!==id):[...s.favorites,id]}));}
export function breedRegister(s,id){validateSave(s);return validateSave(inherit(s,{...s,collection:registerBreeding(s.collection,id)}));}
export function setTitle(s,id){return validateSave(inherit(s,{...s,title:id||null}));}
export function encodeSave(s){if(contexts.has(s))throw Error("レビュー用セーブは書き出せません");return JSON.stringify(validateSave(s));}
export function decodeSave(raw){if(typeof raw!=="string"||raw.length>20000000)throw Error("セーブサイズが大きすぎます");return copy(validateSave(JSON.parse(raw)));}
export function mergeSaves(a,b){
 if(contexts.has(a)||contexts.has(b))throw Error("レビュー用セーブは統合できません");
 validateSave(a);validateSave(b);const map=new Map(a.collection.horses.map(h=>[h.id,h]));
 for(const h of b.collection.horses){const old=map.get(h.id);if(!old){map.set(h.id,h);continue;}
 const normalize=x=>({...x,status:"retired"});
 if(JSON.stringify(normalize(old))!==JSON.stringify(normalize(h)))throw Error("同じIDの異なる産駒が存在します");
 if(h.status==="breeding")map.set(h.id,h);}
 return copy(validateSave({...a,collection:{schemaVersion:1,horses:[...map.values()]},favorites:[...new Set([...a.favorites,...b.favorites])],title:a.title??b.title}));
}
export function collectionView(s,tab="all",query=""){
 const q=query.trim().toLowerCase(),lookup=pedigreeLookup(s);
 return s.collection.horses.filter(h=>(tab==="all"||tab==="hall"&&h.hall||tab==="favorites"&&s.favorites.includes(h.id)||tab==="breeding"&&h.status==="breeding")&&[h.name,lookup(h.sireId)?.name,lookup(h.damId)?.name].some(n=>n?.toLowerCase().includes(q))).sort((a,b)=>tab==="hall"?b.career.g1Wins-a.career.g1Wins||b.career.wins-a.career.wins:0).reverse().sort((a,b)=>tab==="hall"?b.career.g1Wins-a.career.g1Wins||b.career.wins-a.career.wins:0);
}
