import {replayParams,replayFromParams} from "./replay-link.mjs";
import {AUDIO_DEFAULTS,readAudio,writeAudio,paginate,collectionProgress,savedSiblings} from "./beta-features.mjs";
import {estimateOdds} from "./race-metrics.mjs";
import {pedigreeCrosses} from "../engine/genetics.mjs";
import {raceDetailRows} from "./race-details.mjs?v=venue01";
import {GOING_LABELS} from "../engine/race-conditions.mjs";
import {virtualJockeyName} from "./jockey-casting.mjs?v=local02";
const riderName=(r,h)=>virtualJockeyName(r,h.history,h.seed);
import {reviewStorageKey,loadReviewSave,storeReviewSave} from "./review-save.mjs";
import {realCoat,coatIllustration,exactCoatIllustration} from "./real-coats.mjs";
import {pairingReport,aptitudeGrade} from "./pairing-report.mjs?v=pair01";
import {openReviewRegistry} from "./registry-bridge.mjs";
import {registrySiblingRows,findSiblings} from "./siblings.mjs?v=siblings01";
import {selectReviewPair} from "./review-pair.mjs";
import {legacyIndex} from "./legacy.mjs";
import {careerEventFrame,raceLifeFrames,renderLifeReport} from "./life-story.mjs";
import {preparationFrames,debutFrames} from "./preparation.mjs";
import {birthFrames,renderBirthReport} from "./birth.mjs";
import {finaleFrames,speechGrace,nextSpeechWait} from "./finale.mjs";
import {raceNarration,milestoneNarration} from "./narration.mjs";
import {FIXTURES,SPEEDS,ROUTE_LABELS,isMajor,raceLabel,createRun,chooseRunRoute,timeline,resultText} from "./model.mjs?v=venue01";
import {SAVE_KEY,ACHIEVEMENTS,emptySave,decodeSave,encodeSave,mergeSaves,saveRun,parentPool,pedigreeLookup,favorite,breedRegister,setTitle,unlocked,collectionView} from "./save.mjs";
import {leading,LEADING_METRICS,bestWins} from "./leading.mjs";
import {racePresentation,victoryPresentation,resultDelay,liveRaceTotals} from "./presentation.mjs";
import {sceneMarkup,horsePortrait} from "./scenes.mjs";
import {motionClasses} from "./cinema.mjs";
import {themeClass} from "./event-themes.mjs";
import {horseAppearance,appearanceLabel} from "./horse-appearance.mjs";
import {createMixer} from "./audio.mjs";
import {photoFrame,specialVictory} from "./special.mjs";
import {appearanceIndex,preloadStickers} from "./stickers.mjs";
const $=id=>document.getElementById(id);
let availableStickers=new Set(),activeNumber=null;
if(typeof Image!=="undefined")preloadStickers(Image).then(v=>{availableStickers=v;refreshPairPortraits();text("assetStatus",v.size===5?"正式馬素材：5/5 原画一致・読み込み済み":"正式馬素材："+v.size+"/5｜不足・不一致の素材は表示しません");if(!$("result").hidden&&run){$("resultPortrait").innerHTML=horsePortrait(horseAppearance(run.foal.id),availableStickers);text("resultAppearance",appearanceLabel(horseAppearance(run.foal.id),availableStickers));}if(!$("collectionPanel").hidden)renderCollection();}).catch(()=>{});
let reviewRegistry=null,reviewParents=[],reviewToken=0,reviewKey=null,demoSaved=null,demoBlocked=false;
const activePool=()=>parentPool(saved);
const activeLookup=()=>pedigreeLookup(saved);
function parentAppearance(id){const fact=reviewRegistry?.facts(id);if(!fact)return horseAppearance(id);return {original:coatIllustration(realCoat(fact)?.coat)};}
function coatText(id){const fact=reviewRegistry?.facts(id);if(!fact)return "";const c=realCoat(fact);return c?c.coat+(c.candidate?"（出典候補・要確認）":"")+(coatIllustration(c.coat)===null?"｜対応イラスト未実装":exactCoatIllustration(c.coat)?"":"｜近似イラスト"):"毛色未確認";}
let saved=emptySave(),storageBlocked=false,collectionTab="all",albumId=null,collectionPage=0;
try{const raw=localStorage.getItem(SAVE_KEY);if(raw)saved=decodeSave(raw);}catch{storageBlocked=true;}
function commit(next){if(storageBlocked)throw Error("検証版セーブを読み込めないため保存停止中です。元データは上書きしません。");if(reviewRegistry)storeReviewSave(localStorage,reviewKey,next);else localStorage.setItem(SAVE_KEY,encodeSave(next));saved=next;refreshTitle();}
function refreshTitle(){text("playerTitle",saved.title?"称号："+ACHIEVEMENTS[saved.title][0]:"称号未設定");}
function refreshParents(){fill("M");fill("F");}
function safe(action){try{action();text("error","");}catch(e){text("error",String(e.message??e));}}
function resultButtons(){const h=replayOnly?null:saved.collection.horses.find(h=>h.id===run?.foal.id);$("copyReplay").disabled=!!reviewRegistry||!run||!replayParams(run);$("albumResult").disabled=!h;$("favoriteResult").disabled=!h;$("breedResult").disabled=!h||h.status==="breeding";text("favoriteResult",h&&saved.favorites.includes(h.id)?"★ お気に入り解除":"☆ お気に入り");text("breedResult",h?.status==="breeding"?"繁殖登録済み":"繁殖登録");}
function renderCollection(){
 const earned=unlocked(saved),all=saved.collection.horses;
 text("collectionStats","生産 "+all.length+"頭｜殿堂 "+all.filter(h=>h.hall).length+"頭｜実績 "+earned.length+"/"+Object.keys(ACHIEVEMENTS).length);
 selectOptions("titleSelect",[["","称号なし"],...earned.map(id=>[id,ACHIEVEMENTS[id][0]])],saved.title??"");
 const list=$("collectionList");list.replaceChildren();
 $("leadingControls").hidden=collectionTab!=="leading";$("collectionPager").hidden=true;
 if(collectionTab==="progress"){const p=collectionProgress(saved);for(const [label,value] of [["生産頭数",p.produced+"頭"],["勝ち上がり",p.winners+"頭"],["勝ち上がり率",p.produced?(p.winners/p.produced*100).toFixed(1)+"%":"—"],["通算成績",p.starts+"戦"+p.wins+"勝"],["重賞勝利",p.graded+"勝"],["G1級勝利",p.g1+"勝"],["殿堂入り",p.hall+"頭"],["繁殖登録",p.breeding+"頭"],["最高世代",p.generations+"世代"],["実績達成",earned.length+"/"+Object.keys(ACHIEVEMENTS).length]])line(list,"p",label+"： "+value);return;}
 if(collectionTab==="legacy"){renderLegacy(list,legacyIndex(saved));return;}
 if(collectionTab==="album"){renderAlbum(list,legacyIndex(saved));return;}
 if(collectionTab==="leading"){
 const metric=$("leadingMetric").value,rows=leading(saved,{role:$("leadingRole").value,metric,query:$("collectionSearch").value});
 if(!rows.length){list.textContent="集計対象の産駒がいません。";return;}
 const note=document.createElement("p");note.className="notice";note.textContent="保存された産駒のみ集計。種牡馬・繁殖牝馬ごとの直接の産駒成績です。";list.append(note);
 for(const r of rows){const card=document.createElement("article");card.className="leading-grid";const rank=document.createElement("span");rank.className="rank";rank.textContent=r.rank;const info=document.createElement("div"),name=document.createElement("h3"),value=document.createElement("p"),detail=document.createElement("p"),best=document.createElement("p");name.textContent=r.name;value.className="metric";value.textContent=LEADING_METRICS[metric]+"："+(metric==="winRate"?r.winRate.toFixed(1)+"%":r[metric]+(metric==="count"?"頭":"勝"));detail.textContent="産駒 "+r.count+"頭｜"+r.starts+"戦"+r.wins+"勝｜G1級 "+r.g1+"勝｜重賞 "+r.graded+"勝";best.textContent="代表産駒："+r.best.name+"（G1級"+r.best.g1+"勝）";info.append(name,value,detail,best);card.append(rank,info);list.append(card);}return;
 }
 if(collectionTab==="achievements"){for(const [id,[name,desc,hidden]] of Object.entries(ACHIEVEMENTS)){const div=document.createElement("p"),has=earned.includes(id);div.textContent=(has?"✓ ":"🔒 ")+(hidden&&!has?"？？？":name+" ― "+desc);list.append(div);}return;}
 const page=paginate(collectionView(saved,collectionTab,$("collectionSearch").value),collectionPage);collectionPage=page.page;const horses=page.rows;
 $("collectionPager").hidden=page.pages<=1;text("collectionPageLabel",(page.page+1)+" / "+page.pages+"（"+page.total+"頭）");$("collectionPrev").disabled=page.page===0;$("collectionNext").disabled=page.page===page.pages-1;
 if(!horses.length){list.textContent="該当する産駒はいません。";return;}
 for(const h of horses){const card=document.createElement("article");card.className="horse-card";const title=document.createElement("h3");title.textContent=h.name+"｜第"+h.generation+"世代"+(h.hall?" ★殿堂":"");const sexTag=document.createElement("span");sexTag.className="sex-label "+(h.sex==="M"?"sex-male":"sex-female");sexTag.textContent=sexLabel(h.sex);title.prepend(sexTag,document.createTextNode(" "));const info=document.createElement("p");const lookup=pedigreeLookup(saved);info.textContent=(lookup(h.sireId)?.name??h.sireId)+" × "+(lookup(h.damId)?.name??h.damId)+"｜"+h.career.starts+"戦"+h.career.wins+"勝｜G1級 "+h.career.g1Wins+"勝";const portrait=document.createElement("div");portrait.className="horse-portrait";portrait.innerHTML=horsePortrait(horseAppearance(h.id),availableStickers);const look=document.createElement("p");look.textContent=appearanceLabel(horseAppearance(h.id),availableStickers);card.append(title,portrait,look,info);
 const actions=document.createElement("div");actions.className="actions";
 const btn=(label,handler)=>{const b=document.createElement("button");b.textContent=label;b.onclick=()=>safe(handler);actions.append(b);};
 btn("記念アルバム",()=>{albumId=h.id;collectionTab="album";renderCollection();revealPanel("collectionList");});
 btn(saved.favorites.includes(h.id)?"★ 解除":"☆ お気に入り",()=>{commit(favorite(saved,h.id));renderCollection();});
 if(h.status!=="breeding")btn("繁殖登録",()=>{commit(breedRegister(saved,h.id));refreshParents();renderCollection();});
 else btn("配合に使う",()=>{$("collectionPanel").hidden=true;$("setup").hidden=false;const id=h.sex==="M"?"sire":"dam";$(id+"Search").value="";fill(h.sex);$(id).value=h.id;refreshPairPortraits();});
 const detail=document.createElement("details"),summary=document.createElement("summary");summary.textContent="全戦績";detail.append(summary);
 for(const r of h.history){const p=document.createElement("p");p.textContent=r.age+"歳 "+r.month+"月 "+r.grade+" "+raceLabel(r)+" "+r.finish+"着（"+r.popularity+"人気）｜"+riderName(r,h);detail.append(p);}
 card.append(actions,detail);list.append(card);}
}
function line(parent,tag,value){const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;}
function albumButton(parent,id,name){const b=line(parent,"button",name);b.onclick=()=>{albumId=id;collectionTab="album";renderCollection();revealPanel("collectionList");};return b;}
function renderAlbum(list,legacy){
 const a=legacy.album(albumId);if(!a){line(list,"p","保存済みの産駒からアルバムを選んでください。");return;}
 const h=a.horse,card=document.createElement("article");card.className="memorial-album";list.append(card);
 line(card,"small","DREAM BLOODLINE｜MEMORIAL");
 line(card,"h2",h.name+"｜第"+h.generation+"世代");
 const portrait=document.createElement("div");portrait.className="horse-portrait";portrait.innerHTML=horsePortrait(horseAppearance(h.id),availableStickers);card.append(portrait);
 line(card,"p",h.career.starts+"戦"+h.career.wins+"勝｜G1級 "+h.career.g1Wins+"勝｜"+h.retirementAge+"歳引退");
 line(card,"h3","競走生活の記念");for(const [label,r] of [["初出走",a.firstStart],["初勝利",a.firstWin],["初G1級勝利",a.firstG1],["最終出走",a.lastStart]])line(card,"p",label+"："+(r?r.age+"歳 "+r.month+"月 "+raceLabel(r)+" "+r.finish+"着":"記録なし"));
 line(card,"p","主な勝ち鞍："+(a.highlights.join(" ／ ")||"重賞勝利なし"));
 line(card,"h3","受け継がれた血統");for(const p of a.parents){if(p.saved)albumButton(card,p.id,p.name);else line(card,"p",p.name+"（初期配合馬）");}
 line(card,"p","直接の産駒 "+a.children.length+"頭｜全子孫 "+a.descendants+"頭（重複なし）");
 for(const c of a.children)albumButton(card,c.id,c.name+"｜第"+c.generation+"世代");
 for(const p of a.connections){if(p.common.length)line(card,"p","親子制覇："+p.parentName+" → "+p.childName+"｜"+p.common.map(x=>x.name).join(" ／ "));if(p.inherited.length)line(card,"p","親の夢の続き："+p.parentName+" → "+p.childName+"｜"+p.inherited.map(x=>x.name).join(" ／ "));}
 const back=line(card,"button","全産駒へ戻る");back.onclick=()=>{collectionTab="all";renderCollection();}; 
}
function renderLegacy(list,legacy){
 line(list,"h3","世代を超えた記録");line(list,"p","保存済みの産駒のみ集計。史実・初期配合馬の戦績は推測しません。").className="notice";
 if(!legacy.generations.length){line(list,"p","まだ保存された産駒がいません。");return;}
 for(const g of legacy.generations){const p=line(list,"p","第"+g.generation+"世代｜"+g.count+"頭｜"+g.wins+"勝｜G1級 "+g.g1+"勝");p.className="generation-row";}
 line(list,"h3","親子制覇・親の夢の続き");
 if(!legacy.pairs.length)line(list,"p","達成記録なし");
 for(const p of legacy.pairs){const card=document.createElement("article");card.className="legacy-record";if(p.common.length)line(card,"p","親子制覇｜"+p.common.map(x=>x.name).join(" ／ "));if(p.inherited.length)line(card,"p","親の夢の続き｜"+p.inherited.map(x=>x.name).join(" ／ "));albumButton(card,p.parentId,p.parentName);albumButton(card,p.childId,p.childName);list.append(card);}
 line(list,"h3","世代を超えた同一G1級制覇");
 if(!legacy.longLegacy.length)line(list,"p","達成記録なし");
 for(const p of legacy.longLegacy){const card=document.createElement("article");card.className="legacy-record";line(card,"p",p.shared.map(x=>x.name).join(" ／ "));albumButton(card,p.ancestorId,p.ancestorName);albumButton(card,p.childId,p.childName);list.append(card);}
}
function openCollection(){reviewToken++;stop();$("setup").hidden=$("result").hidden=true;$("collectionPanel").hidden=false;renderCollection();revealPanel("collectionPanel");}

let birthQueue=[];
let replayOnly=false,run=null,items=[],cursor=0,timer=null,speed=1,paused=false,waiting=false,pending=null,frames=[],celebrations=[],manual=false,chosen=false,fx=true,context=null,mixer=null,silentScene=false,activeSurface="turf",activeRace=null,bgmTimer=null,bgmIndex=0;
const names=["ドリームノヴァ","ルミナスゲート","ブルームレガシー","アステルリーフ","ミラージュウィンド","ノーブルアーク"];
const rand=a=>a[Math.floor(Math.random()*a.length)];
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const text=(id,value)=>{$(id).textContent=value;};
function selectOptions(id,rows,selected){const el=$(id);el.replaceChildren(...rows.map(([v,label])=>new Option(label,v)));if(rows.some(r=>r[0]===selected))el.value=selected;}
let lastRealSiblingPair=null;
function updateRealSiblings(s,d){
 const box=$("realSiblingBody");if(!s||!d||!reviewRegistry){lastRealSiblingPair=null;box.replaceChildren();text("realSiblingNote",reviewRegistry?"父馬・母馬を選択してください":"実在馬モードで表示されます");return;}
 if(lastRealSiblingPair?.registry===reviewRegistry&&lastRealSiblingPair.s===s.id&&lastRealSiblingPair.d===d.id)return;
 lastRealSiblingPair={registry:reviewRegistry,s:s.id,d:d.id};box.replaceChildren();
 const rows=findSiblings(registrySiblingRows(reviewRegistry),s.id,d.id),lookup=activeLookup();
 text("realSiblingNote",s.name+" × "+d.name+" の仮想産駒から見た関係");
 const counts=line(box,"div","");counts.className="sibling-counts";
 for(const [label,group] of [["全きょうだい",rows.full],["半きょうだい",rows.half],["同父産駒",rows.paternal]]){const cell=line(counts,"div","");line(cell,"small",label);line(cell,"b",group.length+"頭");}
 for(const [key,label,open] of [["full","全きょうだい（父母が同じ）",true],["half","半きょうだい（母が同じ・父が異なる）",true],["paternal","同父産駒（母が異なる）",false],["unknownSire","母が同じ・父未確認（関係未確定）",false],["unknownDam","父が同じ・母未確認（関係未確定）",false]]){
  const group=rows[key];if(key.startsWith("unknown")&&!group.length)continue;
  const details=document.createElement("details");details.className="sibling-group";details.open=open;box.append(details);line(details,"summary",label+"（"+group.length+"頭）");
  const list=line(details,"div","");let shown=0;
  const more=document.createElement("button");more.type="button";more.className="sibling-more";
  function appendRows(n){for(const h of group.slice(shown,shown+n)){
   const row=line(list,"div","");row.className="sibling-row";row.dataset.horseId=h.id;
   const title=line(row,"strong",h.name+" ｜ "+(h.sex==="G"?"騸馬":sexLabel(h.sex))+(h.birthYear?" ｜ "+h.birthYear+"年生":""));
   line(row,"small","父："+(lookup(h.sireId)?.name??"未確認")+" ／ 母："+(lookup(h.damId)?.name??"未確認"));
   line(row,"small","血統情報： "+({wikidata_cc0:"Wikidata",source_reviewed:"出典レビュー済み",wiki_review_candidate:"Wikipedia出典候補",manual_unverified:"未確認候補"}[h.provenance]??"未確認"));
   const link=document.createElement("a");link.href="https://ja.wikipedia.org/w/index.php?search="+encodeURIComponent(h.name);link.target="_blank";link.rel="noopener noreferrer";link.textContent="Wikipedia検索 ↗";row.append(link);
  }shown=Math.min(group.length,shown+n);more.hidden=shown>=group.length;more.textContent="さらに表示（残り"+(group.length-shown)+"頭）";}
  if(!group.length)line(list,"p","登録データ内に該当馬なし");else{appendRows(8);details.append(more);more.onclick=()=>appendRows(30);}
 }
}
function updateSiblings(){
 const [s,d]=parents(),box=$("savedSiblings");box.replaceChildren();updateRealSiblings(s,d);
 if(!s||!d){text("siblingCount","同配合の保存産駒 0頭");return;}
 const hs=savedSiblings(saved,s.id,d.id);text("siblingCount","同配合の保存産駒 "+hs.length+"頭（自家生産）");
 for(const h of [...hs].reverse())line(box,"p",h.name+"｜"+sexLabel(h.sex)+"｜"+h.career.starts+"戦"+h.career.wins+"勝｜G1級 "+h.career.g1Wins+"勝");
}

function refreshPairPortraits(){for(const id of ["sire","dam"]){const h=activePool().find(h=>h.id===$(id).value),el=$(id+"Portrait");if(!el)continue;el.innerHTML=h?horsePortrait(parentAppearance(h.id),availableStickers):"";const coatEl=$(id+"Coat");if(coatEl){coatEl.textContent=h?coatText(h.id):"";const c=h&&realCoat(reviewRegistry?.facts(h.id));if(c?.source){try{const u=new URL(c.source);if(u.protocol==="https:"&&["en.wikipedia.org","ja.wikipedia.org","www.wikidata.org"].includes(u.hostname)&&!u.username&&!u.password){const a=document.createElement("a");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=" 出典を見る";coatEl.append(a);}}catch{}}}}updateSiblings();updatePairPedigree();updatePairCompatibility();}
function normalizeName(s){return String(s??"").normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・'’.-]/g,"");}
function fill(sex){const id=sex==="M"?"sire":"dam",raw=$(id+"Search").value,q=normalizeName(raw),ids=reviewRegistry?new Set(reviewRegistry.search(sex,raw).map(h=>h.id)):null;selectOptions(id,activePool().filter(h=>h.sex===sex&&(normalizeName(h.name).includes(q)||ids?.has(h.id))).map(h=>[h.id,h.name]),$(id).value);refreshPairPortraits();}
function sexLabel(sex){return sex==="M"?"♂ 牡馬":sex==="F"?"♀ 牝馬":"性別不明";}
function setSexLabel(id,sex){const el=$(id);el.textContent=sexLabel(sex);el.className="sex-label "+(sex==="M"?"sex-male":"sex-female");}
function updatePairCompatibility(){
 const el=$("pairCompatibilityBody");if(!el)return;el.replaceChildren();const [s,d]=parents();if(!s||!d){el.textContent="父馬・母馬を選択してください";return;}
 const c=pairingReport(s,d,activeLookup());const grade=c.score>=85?"S":c.score>=75?"A":c.score>=65?"B":c.score>=55?"C":"D";
 const mk=(tag,value="",cls="")=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;};
 const bar=(label,value,cls="")=>{const p=document.createElement("progress");p.max=100;p.value=value;p.className=cls;p.setAttribute("aria-label",label);return p;};
 const title=(label,note)=>{const e=mk("div","","pair-section-head");e.append(mk("h4",label),mk("small",note));return e;};
 const summary=mk("div","","pair-score");summary.append(mk("span","総合相性"),mk("strong",grade+" ｜ "+c.score+"/100"),mk("small",c.surface+" ・ 距離相性 "+c.alignment+"/100"));el.append(summary);
 el.append(title("産駒の適性予測","配合時の平均傾向"));
 const apt=mk("div","","pair-apt-grid");for(const [label,value] of c.aptitudes){const item=mk("div","","pair-apt-cell"),head=mk("div","","pair-apt-head"),mark=mk("b",aptitudeGrade(value)+" "+value,"apt-"+(value>=85?"best":value>=70?"good":value>=50?"fair":"low"));head.append(mk("span",label),mark);item.append(head,bar(label,value,mark.className));apt.append(item);}el.append(apt,mk("p","距離目安："+c.distanceRange+"（中心 "+c.distance+"m）","pair-distance"));
 el.append(title("インブリード / 5代血統","共通祖先の確認"));
 const riskLabel=c.risk>=50?"高":c.risk>=20?"注意":c.risk>0?"低":"検出なし";
 const risk=mk("div","","pair-breedmetrics");
 for(const [label,value] of [["近交係数・概算",(c.coefficient*100).toFixed(2)+"%"],["ゲーム内危険度",c.risk+"%"],["血統判明率",c.coverage+"%"]]){const e=mk("div");e.append(mk("small",label),mk("b",value));risk.append(e);}
 el.append(risk,mk("p","ゲーム内危険度："+riskLabel,"pair-risk-label"),bar("ゲーム内危険度",c.risk,"pair-risk-track"));
 const crossList=mk("div","","pair-cross-list");
 if(c.crosses.length){for(const x of c.crosses){const line=mk("div","","pair-cross-row");const detail=mk("span");detail.append(mk("b",x.pairs.map(([key,n])=>key+(n>1?"（"+n+"組）":"")).join(" / ")),mk("small",x.contribution?"係数寄与 "+(x.contribution*100).toFixed(2)+"%":"上位クロスと重複・加算なし"));line.append(mk("strong",x.name),detail);crossList.append(line);}}else crossList.append(mk("p","確認できる共通祖先なし"));
 el.append(crossList,mk("p","判明 "+c.known+"/62枠。独立経路による5代内の概算（祖先自身の近交は未反映）。未判明の血統がある場合、0%でも安全とは判断できません。危険度は表示用ゲーム指標で、実際の故障・疾病確率ではありません。","pair-breednote"));
 el.append(title("父母の能力傾向","ゲーム内仮想能力"));
 const table=mk("table","","pair-traits-table"),thead=document.createElement("thead"),tr=document.createElement("tr");
 for(const h of ["項目","父","母","平均"])tr.append(mk("th",h));thead.append(tr);table.append(thead);
 const body=document.createElement("tbody");for(const t of c.traits){const row=document.createElement("tr");for(const v of [t.label,t.sire,t.dam,t.mean])row.append(mk("td",String(v)));body.append(row);}table.append(body);el.append(table,mk("p","相性・適性・能力はゲーム用の仮想値。道悪はパワー等からの仮推定。実際の産駒能力は遺伝乱数で変化します。","pair-breednote"));
}
function updatePairPedigree(){const el=$("pairPedigreeBody");if(!el||!$("pairPedigree").open)return;el.replaceChildren();const [s,d]=parents();if(!s||!d){el.textContent="父馬・母馬を選択してください";return;}const lookup=activeLookup(),cross=pedigreeCrosses(s.id,d.id,lookup);let ids=[s.id,d.id];for(let g=1;g<=5;g++){const row=document.createElement("div");row.className="pedigree-generation";const heading=document.createElement("b");heading.textContent=g+"代";row.append(heading);for(const id of ids){const cell=document.createElement("span");cell.textContent=(id&&lookup(id)?.name)||"不明";row.append(cell);}el.append(row);ids=ids.flatMap(id=>{const h=id&&lookup(id);return [h?.sireId??null,h?.damId??null];});}const note=document.createElement("p");note.textContent="インブリード："+(cross.crosses.length?cross.crosses.map(c=>(lookup(c.id)?.name??c.id)+"（"+[...(c.sireGenerations??[]),...(c.damGenerations??[])].join("×")+"）").join(" / "):"確認できる共通祖先なし")+(cross.incomplete?"｜血統に不明情報あり":"")+"｜共通祖先のゲーム内指標 "+(cross.exposure*100).toFixed(1)+"%（医学的リスクではない）";el.append(note);}
function renderRaceInfo(r){const box=$("raceInfo");box.hidden=!r;if(!r)return;const odds=estimateOdds(r.popularity,r.fieldSize),style={escape:"逃げ",front:"先行",stalk:"差し",close:"追込"},prior=run.career.history.filter(x=>x.week<r.week),wins=prior.filter(x=>x.finish===1).length;box.dataset.grade=r.grade;if(r.age>=3&&r.campaignRoute){text("liveRoute","現在の路線： "+(ROUTE_LABELS[r.campaignRoute]??r.campaignRoute));$("liveRoute").hidden=false;}text("raceInfoTitle",r.age+"歳 "+r.month+"月｜"+r.grade+" "+raceLabel(r)+"｜"+run.foal.name+" "+(run.foal.sex==="M"?"牡":"牝")+r.age);const grid=$("raceInfoGrid");grid.replaceChildren();for(const [label,value] of [["競馬場",r.venue&&r.venue!=="地方"?r.venue:"記録なし（旧版）"],["馬場",(r.surface==="dirt"?"ダート":r.surface==="turf"?"芝":"不明")+" "+r.distance+"m"],["馬場状態",GOING_LABELS[r.going]??"記録なし（旧版）"],["頭数",r.fieldSize??"不明"],["馬番",r.gate??"不明"],["人気",r.popularity??"不明"],["単勝参考",odds===null?"不明":odds.toFixed(1)+"倍"],["騎手",riderName(r,{history:run.career.history,seed:run.seed})],["戦法",style[r.style]??"不明"],["ペース",({fast:"ハイ",medium:"平均",slow:"スロー"})[r.pace]??"不明"],["出走前成績",prior.length+"戦"+wins+"勝"]]){const cell=document.createElement("div"),k=document.createElement("small"),b=document.createElement("b");k.textContent=label;b.textContent=value;cell.append(k,b);grid.append(cell);}}

function parents(){return [activePool().find(h=>h.id===$("sire").value),activePool().find(h=>h.id===$("dam").value)];}
function shuffle(recommended){if(reviewRegistry){const [s,d]=selectReviewPair(activePool(),recommended);$("sireSearch").value=$("damSearch").value="";fill("M");fill("F");$("sire").value=s.id;$("dam").value=d.id;refreshPairPortraits();return;}const pairs=activePool().filter(h=>h.sex==="M").flatMap(s=>activePool().filter(h=>h.sex==="F").map(d=>[s,d]));const eligible=recommended?pairs.filter(([s,d])=>Math.abs(s.optimalDistance-d.optimalDistance)<=500&&Math.max(Math.min(s.traits.turf,d.traits.turf),Math.min(s.traits.dirt,d.traits.dirt))>=70):pairs;const [s,d]=rand(eligible.length?eligible:pairs);$("sireSearch").value=$("damSearch").value="";fill("M");fill("F");$("sire").value=s.id;$("dam").value=d.id;refreshPairPortraits();}
function initAudio(){try{const C=window.AudioContext||window.webkitAudioContext;if(C){context??=new C();mixer??=createMixer(context);context.resume().catch(()=>{});}}catch{}}
function cue(kind){if(!$("sfxOn").checked||speed===8){mixer?.stop("sfx");return;}mixer?.cue(kind,{volume:Number($("sfxVolume").value)/100,speed,race:activeRace});}
function chime(win){cue(win?"win":"close");}
function bgm(){clearInterval(bgmTimer);mixer?.stop("bgm");if(paused||waiting||silentScene||speed===8||$("live").hidden||!$("bgmOn").checked)return;bgmTimer=setInterval(()=>{mixer?.beat(bgmIndex++,{volume:Number($("bgmVolume").value)/100,intense:!!pending});},460);}
let voicePending=false,voiceToken=0;
function cancelVoice(){voiceToken++;voicePending=false;try{window.speechSynthesis?.cancel();}catch{}}
function speak(message){if(!message)return;if(!$("voiceOn").checked||speed>=8||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;try{cancelVoice();const u=new SpeechSynthesisUtterance(message);u.lang="ja-JP";u.rate=Math.min(2,1.04+speed*.12);u.pitch=1.04;u.volume=Number($("voiceVolume").value)/100;const token=voiceToken;voicePending=true;u.onend=u.onerror=()=>{if(token===voiceToken)voicePending=false;};window.speechSynthesis.speak(u);}catch{voicePending=false;}}
function stop(){clearTimeout(timer);timer=null;clearInterval(bgmTimer);mixer?.stop();cancelVoice();}
function fail(e){stop();text("error",String(e?.message??e));$("setup").hidden=false;$("live").hidden=$("result").hidden=true;}
function revealPanel(id){$(id).scrollIntoView({block:"start",behavior:"instant"});}
function keepStageVisible(){const el=$("stage"),rect=el.getBoundingClientRect(),hud=$("raceInfo"),top=(hud.hidden?0:hud.offsetHeight)+12,limit=window.innerHeight-12;if(rect.height<=limit-top&&(rect.top<top||rect.bottom>limit)){window.scrollBy({top:rect.top-top,behavior:"instant"});}else if(rect.top>limit-80){el.scrollIntoView({block:"nearest",behavior:"instant"});}}
function syncMotion(){const el=$("stage");el.className=el.className.replace(/\bmotion-(?:x[1248]|paused)\b/g,"").replace(/\s+/g," ").trim()+" "+motionClasses(speed,paused);}
let stageVersion=0;const elStageVersion=()=>stageVersion;
function stage(tag,title,detail,cls="",art="none"){$("stageRank").hidden=true;stageVersion++;cancelVoice();text("stageTag",tag);text("stageTitle",title);text("stageDetail",detail);const themed=cls.includes("major")&&!/\b(?:blackout|photo|heartbeat)\b/.test(cls)&&fx&&speed<8&&$("presentationMode").value!=="simple"?themeClass(activeRace):"";$("stage").className="stage"+(cls?" "+cls:"")+(themed?" "+themed:"");syncMotion();$("stageArt").className="scene-art"+(["gate","gallop","stretch","portrait","finish"].includes(art)?" wide-scene":"");$("stageArt").innerHTML=sceneMarkup(art,{surface:activeSurface,race:themed?activeRace:null,available:availableStickers,appearance:appearanceIndex(run?.foal.id),sireAppearance:appearanceIndex(run?.sire.id),damAppearance:appearanceIndex(run?.dam.id),number:activeNumber,profile:horseAppearance(run?.foal.id),sireProfile:parentAppearance(run?.sire.id),damProfile:parentAppearance(run?.dam.id)});if(cls.includes("major")||cls.includes("life-event")){keepStageVisible();const current=elStageVersion();requestAnimationFrame(()=>{if(! $("live").hidden&&elStageVersion()===current)keepStageVisible();});}}
function append(message){const div=document.createElement("div");div.textContent=message;$("log").prepend(div);}
function eventText(e){return ({ "local-transfer":"地方競馬へ移籍","injury":e.careerEnding?"故障により引退":"故障・休養へ","spell-start":"放牧・調整開始","spell-end":"復帰調教完了","entry-excluded":"出走除外・次走を再検討","priority-earned":"優先出走権を獲得","retirement":"引退"})[e.type]??e.type;}
function schedule(ms,{waitVoice=false}={}){clearTimeout(timer);if(paused||waiting)return;let grace=waitVoice?speechGrace(speed):0;const advance=()=>{if(paused||waiting)return;const delay=nextSpeechWait(grace,voicePending);if(delay){grace-=delay;timer=setTimeout(advance,delay);return;}cancelVoice();step();};timer=setTimeout(advance,Math.max(30,ms/speed));}
function showRace(r){
 pending=null;frames=[];$("push").hidden=true;
 if(silentScene){silentScene=false;bgm();}const mode=$("presentationMode").value||"impact";
 const victory=fx&&speed<8?victoryPresentation(r,{mode,history:run.career.history}):null;
 const milestones=specialVictory(r,{history:run.career.history,foal:run.foal,sire:run.sire,dam:run.dam,mode,speed,enabled:fx,lastRun:run.career.history.at(-1)?.week===r.week});
 celebrations=[...finaleFrames(r,{history:run.career.history,milestones,mode,speed,enabled:fx}),...raceLifeFrames(r,run.career.history,{enabled:fx,speed,mode})];
 const detail=r.age+"歳 "+r.month+"月｜"+r.popularity+"番人気 → "+r.finish+"着｜上3F "+r.last3F.toFixed(1)+"秒";
 if(victory){stage(victory.tag,victory.title,victory.detail+"｜"+detail,victory.cls,victory.art);cue(victory.cue);}
 else if(fx&&speed<8&&mode!=="simple"&&isMajor(r)&&r.finish===2&&Number.isFinite(r.marginSeconds)&&r.marginSeconds>=.01&&r.marginSeconds<=.05){stage("CLOSE FINISH","僅差の2着",detail+"｜勝ち馬との差 "+r.marginSeconds.toFixed(2)+"秒","major heartbeat","finish");}
 else stage(r.finish===1?"WIN":r.grade,raceLabel(r),detail,fx&&speed<8&&mode!=="simple"?(isMajor(r)?"major race-result":"everyday race-result")+(r.finish===1?" ordinary-win":r.finish<=3?" placed":" missed"):"",fx&&speed<8&&mode!=="simple"?(r.finish===1?"trophy":"portrait"):"none");
 const rank=$("stageRank");rank.textContent=r.finish+"着";rank.className=r.finish===1?"rank-first":r.finish<=3?"rank-placed":"rank-other";rank.hidden=false;
 const stats=liveRaceTotals(run.career.history.filter(x=>x.week<=r.week));text("liveRecord",stats.starts+"戦"+stats.wins+"勝");text("liveG1",stats.g1+"勝");text("liveG2",stats.g2+"勝");text("liveG3",stats.g3+"勝");const recordCell=$("raceInfoGrid").lastElementChild;if(recordCell){recordCell.firstElementChild.textContent="現在の成績";recordCell.lastElementChild.textContent=stats.starts+"戦"+stats.wins+"勝";}
 append(r.age+"歳 "+r.month+"月 "+raceLabel(r)+" "+r.finish+"着｜"+riderName(r,{history:run.career.history,seed:run.seed}));
 if(speed<8){if(!victory&&fx&&mode!=="simple"&&(isMajor(r)||r.finish===1))chime(r.finish===1);else if(!victory)cue(r.finish<=3?"close":"defeat");speak(raceNarration(r,"result",{horse:run.foal.name,mode,speed,enabled:fx}));}
 schedule(resultDelay(r,speed,fx,mode),{waitVoice:true});
}
function advancePresentation(){
 if(!pending)return;
 if(!fx||speed===8||$("presentationMode").value==="simple"||!frames.length){showRace(pending);return;}
 const f=frames.shift();const quiet=["silence","heartbeat"].includes(f.cue);if(quiet!==silentScene){silentScene=quiet;bgm();}stage(f.tag,f.title,f.detail,f.cls,f.art);$("push").hidden=!f.push;cue(f.cue);
 if(["preview-dark","intro","start","stretch","red-rise","gold-rise","charge","finish"].includes(f.cue))speak(raceNarration(pending,f.cue,{horse:run.foal.name,mode:$("presentationMode").value||"impact",speed,enabled:fx}));
 if(silentScene)cancelVoice();
 schedule(f.ms,{waitVoice:true});
}
function advanceBirth(){if(!fx||speed===8||$("presentationMode").value==="simple"){birthQueue=[];return false;}const f=birthQueue.shift();if(!f)return false;stage(f.tag,f.title,f.detail,f.cls,f.art);cue(f.cue);schedule(f.ms);return true;}
function step(){if(paused||waiting)return;if(birthQueue.length&&advanceBirth())return;if(pending){advancePresentation();return;}if(celebrations.length){if(!fx||speed===8||$("presentationMode").value==="simple"){celebrations=[];}else{const f=celebrations.shift();stage(f.tag,f.title,f.detail,f.cls,f.art);cue(f.cue);speak(milestoneNarration(f,run.foal.name,{mode:$("presentationMode").value||"impact",speed,enabled:fx}));schedule(f.ms,{waitVoice:true});return;}}const item=items[cursor++];if(!item){finish();return;}text("progress",Math.min(cursor,items.length)+" / "+items.length);
 if(item.kind==="route"){renderRaceInfo(null);if(manual&&!chosen){waiting=true;stop();$("routePanel").hidden=false;selectOptions("route",Object.entries(ROUTE_LABELS).filter(([key])=>key!=="filly"||run.foal.sex==="F"),run.career.routeDecision?.route??"auto");const past=run.career.history.filter(r=>r.age===2);text("routeInfo",sexLabel(run.foal.sex)+"｜2歳戦績 "+past.length+"戦"+past.filter(r=>r.finish===1).length+"勝。今後の目標を選択してください。");stage("陣営会議","今後の路線","2歳時の戦績をもとに方針を決定");return;}text("liveRoute","自動選択： "+(ROUTE_LABELS[run.career.routeDecision?.route]??"適性を見ながら決定"));$("liveRoute").hidden=false;schedule(100);return;}
 if(item.kind==="event"){renderRaceInfo(null);append(eventText(item));const f=fx&&speed<8&&$("presentationMode").value!=="simple"?careerEventFrame(item,run.career):null;if(f){activeRace=null;activeNumber=null;stage(f.tag,f.title,f.detail,f.cls,f.art);cue(f.cue);schedule(f.ms);}else{stage("競走生活",eventText(item),"");schedule(450);}return;}
 activeRace=item;activeSurface=item.surface;activeNumber=item.gate;renderRaceInfo(item);const options={enabled:fx,speed,mode:$("presentationMode").value||"impact",sire:run.sire.name,dam:run.dam.name,horse:run.foal.name,jockey:riderName(item,{history:run.career.history,seed:run.seed}),history:run.career.history};const first=run.career.history[0];frames=[...(first&&first.week===item.week&&first.raceId===item.raceId?debutFrames(item,options):[]),...racePresentation(item,options)];if(frames.length){const photo=photoFrame(item);if(photo){const reveal=frames.findIndex(f=>f.tag==="RESULT");frames.splice(reveal<0?frames.length:reveal,0,photo);}pending=item;advancePresentation();return;}showRace(item);
}
function start(newRun,ask,readOnly=false){$("retryPanel").hidden=true;replayOnly=readOnly;reviewToken++;stop();bgmIndex=0;activeSurface="turf";activeRace=null;activeNumber=null;renderRaceInfo(null);run=newRun;text("liveRecord","0戦0勝");for(const id of ["liveG1","liveG2","liveG3"])text(id,"0勝");manual=ask;chosen=!ask;items=timeline(run);cursor=0;paused=waiting=false;pending=null;frames=[];celebrations=[];silentScene=false;$("setup").hidden=$("result").hidden=true;$("live").hidden=false;$("routePanel").hidden=$("push").hidden=true;$("log").replaceChildren();text("liveName",run.foal.name);setSexLabel("liveSex",run.foal.sex);$("liveRoute").hidden=true;text("liveHorseProfile","父 "+run.sire.name+" × 母 "+run.dam.name+"｜"+({early:"早熟",earlyNormal:"早め",lateNormal:"遅め",late:"晩成"})[run.foal.growthType]+"｜適距離目安 "+(run.foal.optimalDistance??"不明")+"m");text("pause","一時停止");text("progress","0 / "+items.length);renderBirthReport($("birthReport"),run.foal);$("birthDetails").open=false;stage("新たな命","競走生活スタート","父 "+run.sire.name+" × 母 "+run.dam.name);revealPanel("live");initAudio();bgm();const introOptions={enabled:fx,speed,mode:$("presentationMode").value||"impact"};birthQueue=[...birthFrames(run,introOptions),...preparationFrames(run.foal,introOptions)];if(!advanceBirth())schedule(400);}
function finish(){$("retryPanel").hidden=true;$("raceDetail").hidden=true;stop();birthQueue=[];pending=null;frames=[];celebrations=[];waiting=false;silentScene=false;$("live").hidden=true;$("result").hidden=false;revealPanel("result");const c=run.career;renderLifeReport($("lifeReport"),run);$("lifeDetails").open=false;text("summary",resultText(run));setSexLabel("resultSex",run.foal.sex);$("resultPortrait").innerHTML=horsePortrait(horseAppearance(run.foal.id),availableStickers);text("resultAppearance",appearanceLabel(horseAppearance(run.foal.id),availableStickers));const reasons={stud:"種牡馬入り",breeding:"繁殖牝馬入り",decline:"能力の衰え",age:"年齢上限",injury:"故障","local-decline":"地方での衰え","local-no-win":"地方未勝利",soundness:"身体的な負担","no-win":"未勝利"};text("retirement","引退理由："+(reasons[c.retirementReason]??c.retirementReason));text("bestWins","主な勝ち鞍："+(bestWins(c.history).join(" / ")||"重賞勝利なし"));try{if(!replayOnly)commit(saveRun(saved,run));else text("error","共有結果の再現モード：コレクションには保存しません。");}catch(e){text("error","結果を保存できません："+e.message);}const h=replayOnly?null:saved.collection.horses.find(h=>h.id===run.foal.id);text("achievements","獲得実績："+(h?.achievements??c.achievements).map(id=>ACHIEVEMENTS[id]?.[0]??id).join(" / "));resultButtons();$("results").replaceChildren(...c.history.map(r=>{const tr=document.createElement("tr");for(const [i,v] of [r.age+"歳"+r.month+"月",r.grade+" "+raceLabel(r),r.popularity+"人気",r.finish+"着",r.time.toFixed(2),r.last3F.toFixed(1),riderName(r,{history:c.history,seed:run.seed})].entries()){const td=document.createElement("td");if(i===1){const b=document.createElement("button");b.type="button";b.textContent=v;b.onclick=()=>showRaceDetail(r);td.append(b);}else td.textContent=v;tr.append(td);}return tr;}));}
$("sire").onchange=refreshPairPortraits;$("dam").onchange=refreshPairPortraits;$("sireSearch").oninput=()=>fill("M");$("damSearch").oninput=()=>fill("F");$("random").onclick=()=>shuffle(false);$("recommend").onclick=()=>shuffle(true);$("rename").onclick=()=>{$("name").value=rand(names);};
$("run").onclick=()=>{try{text("error","");const [s,d]=parents();if(!s||!d)throw Error("父馬と母馬を選択してください");let value=seed();while(activeLookup()("preview-"+value.toString(16)))value=seed();start(createRun(s,d,{seed:value,name:$("name").value,lookup:activeLookup()}),$("routeMode").value==="manual");}catch(e){fail(e);}};
$("routeConfirm").onclick=()=>{try{run=chooseRunRoute(run,$("route").value);items=timeline(run);cursor=items.findIndex(e=>e.kind==="route")+1;chosen=true;waiting=false;paused=false;$("routePanel").hidden=true;text("liveRoute","選択路線： "+(ROUTE_LABELS[run.career.routeDecision?.route]??"おまかせ"));$("liveRoute").hidden=false;bgm();schedule(100);}catch(e){fail(e);}};
$("push").onclick=()=>{if(pending&&!$("push").hidden&&!paused&&!waiting){clearTimeout(timer);showRace(pending);}};
$("pause").onclick=()=>{if(waiting)return;paused=!paused;syncMotion();text("pause",paused?"再開":"一時停止");if(paused)stop();else{bgm();schedule(100);}};
$("speed").onclick=()=>{speed=SPEEDS[(SPEEDS.indexOf(speed)+1)%SPEEDS.length];syncMotion();text("speed","速度 ×"+speed);mixer?.stop("sfx");bgm();cancelVoice();if(!paused&&!waiting)schedule(100);};
$("fx").onclick=()=>{fx=!fx;if(!fx){birthQueue=[];mixer?.stop("sfx");cancelVoice();}text("fx","演出 "+(fx?"ON":"OFF"));if(!fx&&pending&&!paused&&!waiting){clearTimeout(timer);showRace(pending);}};
$("skip").onclick=()=>{if(manual&&!chosen&&items.some(e=>e.kind==="route")){clearTimeout(timer);birthQueue=[];pending=null;frames=[];celebrations=[];silentScene=false;mixer?.stop();$("push").hidden=true;cursor=items.findIndex(e=>e.kind==="route");paused=waiting=false;text("pause","一時停止");step();}else finish();};
$("presentationMode").onchange=()=>{if($("presentationMode").value==="simple"){birthQueue=[];mixer?.stop("sfx");cancelVoice();if(pending&&!paused&&!waiting){clearTimeout(timer);showRace(pending);}}};
const audioKeys=Object.keys(AUDIO_DEFAULTS);
function applyAudio(p){for(const k of audioKeys)for(const id of [k,"setup-"+k]){const el=$(id);if(typeof p[k]==="boolean")el.checked=p[k];else el.value=p[k];}}
function audioChanged(k,el){const p=Object.fromEntries(audioKeys.map(id=>[id,typeof AUDIO_DEFAULTS[id]==="boolean"?$(id).checked:Number($(id).value)]));p[k]=typeof AUDIO_DEFAULTS[k]==="boolean"?el.checked:Number(el.value);applyAudio(p);writeAudio(localStorage,p);if(k==="sfxOn"||k==="sfxVolume")mixer?.stop("sfx");if(k==="bgmOn"||k==="bgmVolume"){if(!$("live").hidden)initAudio();bgm();}if(k==="voiceOn"&&!p.voiceOn||k==="voiceVolume")cancelVoice();}
applyAudio(readAudio(localStorage));
for(const k of audioKeys)for(const id of [k,"setup-"+k])$(id)[typeof AUDIO_DEFAULTS[k]==="boolean"?"onchange":"oninput"]=()=>audioChanged(k,$(id));
for(const id of ["audioReset","setup-audioReset"])$(id).onclick=()=>{applyAudio(AUDIO_DEFAULTS);writeAudio(localStorage,AUDIO_DEFAULTS);mixer?.stop();cancelVoice();bgm();};
$("replay").onclick=()=>start(run,false,replayOnly);
function retryRandomName(){const options=names.filter(n=>n!==run.foal.name&&n!==$("retryName").value);$("retryName").value=rand(options.length?options:names);}
$("retry").onclick=()=>{if(!run)return;text("retryPair",run.sire.name+" × "+run.dam.name);$("retryName").value="";retryRandomName();$("retryRoute").value=manual?"manual":"auto";$("retryPanel").hidden=false;revealPanel("retryPanel");$("retryName").focus({preventScroll:true});$("retryName").select();};
$("retryRename").onclick=retryRandomName;
$("retrySameName").onclick=()=>{$("retryName").value=run.foal.name;};
$("retryCancel").onclick=()=>{$("retryPanel").hidden=true;$("retry").focus();};
$("retryForm").onsubmit=e=>{e.preventDefault();try{
 if(!run)throw Error("再配合できる産駒がありません");
 const previous=run,lookup=activeLookup(),s=lookup(previous.sire.id),d=lookup(previous.dam.id);
 if(!s||!d)throw Error("同じ父母を現在のデータから取得できません");
 let value=seed();while(value===previous.seed||lookup("preview-"+value.toString(16)))value=seed();
 const next=createRun(s,d,{seed:value,name:$("retryName").value,lookup});
 const ask=$("retryRoute").value==="manual";$("name").value=next.foal.name;$("routeMode").value=ask?"manual":"auto";
 $("sireSearch").value="";$("damSearch").value="";refreshParents();$("sire").value=s.id;$("dam").value=d.id;refreshPairPortraits();
 text("error","");start(next,ask,false);
 }catch(err){fail(err);}};

$("back").onclick=()=>{stop();$("result").hidden=true;$("setup").hidden=false;updateSiblings();revealPanel("setup");};
$("copy").onclick=async()=>{if(reviewRegistry)return;try{await navigator.clipboard.writeText(resultText(run)+"（開発検証版）");text("error","コピーしました");}catch{ text("error","コピーできませんでした");}};
function replayUrl(){if(reviewRegistry||!run)return null;const p=replayParams(run);if(!p)return null;const u=new URL(location.href);u.search="";u.hash="replay="+p;return u.href;}
$("copyReplay").onclick=async()=>{const url=replayUrl();if(!url)return;try{await navigator.clipboard.writeText(url);text("error","結果再現URLをコピーしました");}catch{text("error","URLをコピーできませんでした");}};
$("share").onclick=()=>{if(reviewRegistry)return;const url=replayUrl();window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(resultText(run)+"（架空馬・開発検証版）"+(url?"\n"+url:"")),"_blank","noopener,noreferrer");};
function prepareReplay(){const raw=location.hash;if(!raw.startsWith("#replay="))return;try{const candidate=replayFromParams(raw.slice(8));$("sharedReplay").hidden=false;text("sharedReplayName",candidate.foal.name+"｜"+candidate.sire.name+" × "+candidate.dam.name);$("sharedReplayRun").onclick=()=>{if(reviewRegistry){text("error","架空馬モードに戻ってください");return;}start(candidate,false,true);};}catch(e){text("error","共有情報を再現できません："+e.message);}}
prepareReplay();
$("png").onclick=()=>{if(reviewRegistry)return;const c=document.createElement("canvas");c.width=1000;c.height=520;const g=c.getContext("2d");g.fillStyle="#12372d";g.fillRect(0,0,1000,520);g.strokeStyle="#b49555";g.lineWidth=8;g.strokeRect(22,22,956,476);g.fillStyle="#fff8e8";g.textAlign="center";g.font="30px sans-serif";g.fillText("DREAM BLOODLINE / 開発検証版",500,100);g.font="bold 48px sans-serif";g.fillText(run.foal.name,500,200,900);g.font="32px sans-serif";g.fillText(run.career.starts+"戦 "+run.career.wins+"勝",500,290);g.fillText("G1・Jpn1 "+run.career.g1Wins+"勝",500,350);g.font="22px sans-serif";g.fillText("架空馬によるシミュレーション",500,440);c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="dream-bloodline-preview.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},"image/png");};
fill("M");fill("F");

 $("albumResult").onclick=()=>{albumId=run.foal.id;collectionTab="album";openCollection();};
$("collectionTop").onclick=openCollection;$("collectionResult").onclick=openCollection;
$("collectionClose").onclick=()=>{$("collectionPanel").hidden=true;$("setup").hidden=false;refreshParents();revealPanel("setup");};
$("favoriteResult").onclick=()=>safe(()=>{commit(favorite(saved,run.foal.id));resultButtons();});
$("breedResult").onclick=()=>safe(()=>{commit(breedRegister(saved,run.foal.id));resultButtons();refreshParents();});
for(const b of document.querySelectorAll("[data-collection]"))b.onclick=()=>{collectionTab=b.dataset.collection;collectionPage=0;renderCollection();};
$("collectionSearch").oninput=()=>{collectionPage=0;renderCollection();};$("collectionPrev").onclick=()=>{collectionPage--;renderCollection();};$("collectionNext").onclick=()=>{collectionPage++;renderCollection();};$("leadingRole").onchange=renderCollection;$("leadingMetric").onchange=renderCollection;
$("titleSelect").onchange=()=>safe(()=>{commit(setTitle(saved,$("titleSelect").value));renderCollection();});
$("exportSave").onclick=()=>safe(()=>{if(reviewRegistry)throw Error("レビュー用セーブの書き出しは禁止です");const blob=new Blob([encodeSave(saved)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="dream-bloodline-preview-save.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$("importSave").onclick=()=>{if(!reviewRegistry)$("importFile").click();};
$("importFile").onchange=async()=>{const f=$("importFile").files?.[0];$("importFile").value="";if(!f)return;try{if(f.size>20000000)throw Error("ファイルが大きすぎます");const incoming=decodeSave(await f.text());if(reviewRegistry)throw Error("レビュー用セーブは統合できません");commit(mergeSaves(saved,incoming));refreshParents();renderCollection();text("error","セーブを統合しました");}catch(e){text("error","読み込み失敗："+e.message);}};
function reviewMode(registry,key=null,founders=[],loaded=null){
 if(registry){if(!reviewRegistry){demoSaved=saved;demoBlocked=storageBlocked;}saved=loaded;storageBlocked=false;}else if(reviewRegistry){saved=demoSaved;storageBlocked=demoBlocked;demoSaved=null;}
 reviewRegistry=registry;reviewKey=key;reviewParents=founders;collectionTab="all";collectionPage=0;albumId=null;refreshTitle();
 run=null;
 for(const id of ["exportSave","importSave","copy","share","png","copyReplay"])$(id).disabled=!!registry;
 $("reviewExit").disabled=!registry;
 $("reviewStatus").textContent=registry?registry.count+"頭｜毛色確認・候補 "+["M","F","G"].flatMap(sex=>registry.search(sex)).filter(h=>realCoat(registry.facts(h.id))).length+"頭（出典候補を含む）｜端末内専用セーブ":"架空馬モード";
 $("sireSearch").value=$("damSearch").value="";fill("M");fill("F");
}
$("pairPedigree").addEventListener("toggle",updatePairPedigree);
$("reviewFile").onchange=async()=>{const token=++reviewToken;const f=$("reviewFile").files?.[0];$("reviewFile").value="";if(!f)return;text("reviewStatus","読み込み・検証中…");try{
 if(f.size>30000000)throw Error("30MB以下のJSONを指定してください");
 const raw=await f.text(),registry=openReviewRegistry(JSON.parse(raw));if(token!==reviewToken)return;
 if(!registry.counts.M||!registry.counts.F)throw Error("牡馬・牝馬が必要です");
 const key=await reviewStorageKey(raw);if(token!==reviewToken)return;
 const founders=["M","F"].flatMap(sex=>registry.search(sex).map(h=>registry.lookup(h.id)));
 if(founders.some(h=>h.id.startsWith("preview-")))throw Error("産駒IDとの衝突");
 const loaded=loadReviewSave(localStorage,key,founders);if(token!==reviewToken||$("setup").hidden)return;
 reviewMode(registry,key,founders,loaded);text("error","");
 }catch(e){if(token===reviewToken){text("error","読み込み失敗："+e.message);text("reviewStatus","読み込み失敗｜"+e.message+(reviewRegistry?"（直前のレジストリを維持）":"（架空馬モード）"));}}};
function showRaceDetail(r){text("raceDetailTitle",r.grade+" "+raceLabel(r));$("raceDetailBody").replaceChildren(...raceDetailRows(r,riderName(r,{history:run.career.history,seed:run.seed})).flatMap(([k,v])=>{const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=k;dd.textContent=v;return [dt,dd];}));$("raceDetail").hidden=false;$("raceDetail").scrollIntoView({block:"nearest"});}
$("raceDetailClose").onclick=()=>{$("raceDetail").hidden=true;};
$("reviewExit").onclick=()=>{reviewToken++;reviewMode(null);text("error","");};
refreshTitle();if(storageBlocked)text("error","検証版セーブを読み込めません。元データを保持し、保存を停止しています。");

async function loadPublicAlpha(){
 const controls=["run","sire","dam","sireSearch","damSearch","random","recommend","collectionTop","reviewFile","reviewExit"];
 for(const id of controls)$(id).disabled=true;
 try{
  const res=await fetch(new URL("./alpha-registry.json",import.meta.url),{cache:"no-cache"});if(!res.ok)throw Error("HTTP "+res.status);
  const bytes=await res.text(),published=JSON.parse(bytes);
  if(published.status!=="alpha_public_candidate"||published.publicationApproved!==true||published.horses.length!==3030)throw Error("公開データの形式が不正です");
  // Keep review-mode storage and sharing safeguards in the public alpha.
  const internal={...published,status:"review_only_not_for_publication",publicationApproved:false,horses:published.horses.map(h=>({...h,publicationApproved:false}))};
  const registry=openReviewRegistry(internal),key=await reviewStorageKey(bytes);
  const founders=["M","F"].flatMap(sex=>registry.search(sex).map(h=>registry.lookup(h.id)));
  const loaded=loadReviewSave(localStorage,key,founders);
  reviewMode(registry,key,founders,loaded);
 }catch(e){text("error","公開αデータの読み込みに失敗しました： "+e.message);text("reviewStatus","実在馬データの読み込み失敗｜架空馬モードで開始できます");}
 finally{for(const id of controls)if(id!=="reviewExit")$(id).disabled=false;$( "reviewExit").disabled=!reviewRegistry;}
}
loadPublicAlpha();
