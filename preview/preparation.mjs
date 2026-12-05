import {birthDiagnosis} from "./birth.mjs";
import {raceLabel} from "./model.mjs";
// Brief fictional vignettes, not separately simulated training sessions or an official ability test.
const allowed=({enabled=true,speed=1,mode="impact"}={})=>enabled&&speed<8&&mode!=="simple";
export function preparationFrames(foal,options={}){
 if(!allowed(options))return [];
 const d=birthDiagnosis(foal),standard=options.mode==="standard";
 const frames=[
  {tag:"GROWING UP",title:"牧場での育成",detail:d.growth+"｜成長に合わせて基礎を養う",cls:"birth preparation pasture",art:"pasture",cue:"none",ms:900},
  {tag:"STABLE",title:"入厩・デビューへ",detail:"厩舎生活とゲート練習のイメージ",cls:"birth preparation stable",art:"stable",cue:"none",ms:850},
  {tag:"TRAINING",title:"デビューに向けた調整",detail:"成長・体質・コンディションに応じて準備",cls:"birth preparation training",art:"training",cue:"none",ms:950},
  {tag:"POTENTIAL CHECK",title:"能力チェック",detail:d.surface+"｜"+d.range+"向きの可能性（ゲーム内の診断）",cls:"birth preparation assessment",art:"birth",cue:"focus",ms:1000}
 ];
 return standard?[frames[0],frames[3]]:frames;
}
export function debutFrames(r,options={}){
 if(!r||!allowed(options))return [];
 const actualName=raceLabel(r),title=r.grade==="DEBUT"?"新馬戦デビュー":"初出走";
 return [{tag:"DEBUT DAY",title,detail:r.age+"歳 "+r.month+"月｜"+actualName+"｜"+(r.surface==="turf"?"芝":"ダート")+" "+r.distance+"m｜"+(r.registry==="NAR"?"地方":"JRA"),cls:"birth preparation debut-day",art:"gate",cue:"start",ms:1300}];
}
export function renderPreparationReport(container,run){
 const doc=container.ownerDocument;container.replaceChildren();
 const stages=doc.createElement("ol");stages.className="preparation-list";
 for(const frame of [...preparationFrames(run.foal),...debutFrames(run.career.history[0])]){
  const li=doc.createElement("li"),heading=doc.createElement("strong"),detail=doc.createElement("p");heading.textContent=frame.title;detail.textContent=frame.detail;li.append(heading,detail);stages.append(li);
 }
 container.append(stages);
 if(!run.career.history.length){const p=doc.createElement("p");p.textContent="初出走の記録なし。";container.append(p);}
 const note=doc.createElement("p");note.className="notice";note.textContent="育成・入厩・練習はイメージ演出。能力チェックは幼駒のゲーム内診断で、公式能力試験の順位・タイムではありません。初出走の情報のみ競走エンジンの記録を使用します。";container.append(note);
}
