import {renderLifeReport} from "./life-story.mjs";
import {renderPreparationReport} from "./preparation.mjs";
import {birthDiagnosis,renderBirthReport} from "./birth.mjs";
import {horseAppearance} from "./horse-appearance.mjs";
import {horsePortrait} from "./scenes.mjs";
import {preloadStickers} from "./stickers.mjs";
import {gameCompatibility,recommendPartners,randomPair,GOALS} from "./registry-match.mjs";
import {openReviewRegistry,sourceDetails} from "./registry-bridge.mjs";
import {createRun,raceLabel,resultText} from "./model.mjs";
const $=id=>document.getElementById(id),text=(id,v)=>{$(id).textContent=v;};
let registry=null,loadToken=0,bornRun=null,birthAssets=new Set(),prepared=false;
preloadStickers(Image).then(v=>{birthAssets=v;if(bornRun)$("registryBirthArt").innerHTML=horsePortrait(horseAppearance(bornRun.foal.id),v);}).catch(()=>{});
function invalidateBirth(){bornRun=null;prepared=false;$("registryPreparation").hidden=$("registryBirthCard").hidden=$("registryResult").hidden=true;}
const selected={sire:null,dam:null},pages={sire:0,dam:0};
const selectId=side=>"registry"+(side==="sire"?"Sire":"Dam");
const provenance={source_reviewed:"項目別初期レビュー済み（公開未承認）",manual_unverified:"手動入力・未確認",wikidata_cc0:"Wikidata候補・独立確認未完了",wiki_review_candidate:"訂正・祖先レビュー候補"};
const fieldNames={name:"馬名",sex:"性別",birthYear:"生年",coat:"毛色",sire:"父",dam:"母"};
function facts(side,id){const el=$(side+"Facts");el.replaceChildren();const h=registry?.facts(id);if(!h)return;
 const p=document.createElement("p");p.textContent=(h.birthYear??"生年不明")+"｜"+provenance[h.provenance];el.append(p);
 const ancestry=document.createElement("p");ancestry.textContent="父："+(registry.facts(h.parents.sire)?.name??"不明")+" ／ 母："+(registry.facts(h.parents.dam)?.name??"不明");el.append(ancestry);
 const details=document.createElement("details"),summary=document.createElement("summary");summary.textContent="出典・確認状況";details.append(summary);
 const entries=sourceDetails(h);if(!entries.length){const n=document.createElement("p");n.textContent="確認可能な出典URLなし";details.append(n);}
 for(const source of entries){const p=document.createElement("p"),a=document.createElement("a");a.href=source.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=(fieldNames[source.field]??source.field)+"｜"+source.kind;p.append(a);details.append(p);}
 const note=document.createElement("p");note.textContent="リンクはレビュー資料であり、利用許諾や史実の正確性を保証しません。";details.append(note);el.append(details);
}
function refresh(){invalidateBirth();const s=selected.sire,d=selected.dam;facts("sire",s);facts("dam",d);$("registryResult").hidden=true;try{const p=registry.pairing(s,d);text("crosses",(p.crosses.length?p.crosses.map(c=>c.name+" "+c.sireGenerations.join(",")+"×"+c.damGenerations.join(",")).join(" ／ "):"確認できた共通祖先なし")+(p.incomplete?"｜血統に未判明箇所あり":"｜5代範囲の接続あり"));renderPedigree(s,d);renderMatch(p);$("registryBirth").disabled=false;}catch{$("matchMeters").replaceChildren();text("matchSummary","配合相手を選択してください");$("recommendationList").replaceChildren();$("pedigreeBody").replaceChildren();text("pedigreeCoverage","父馬・母馬を選択してください");$("ancestorFacts").replaceChildren();text("crosses","父馬・母馬を選択してください");$("registryBirth").disabled=true;}}
function renderMatch(pair){
 const m=gameCompatibility(pair.sire,pair.dam,$("matchGoal").value);
 text("matchSummary","ゲーム相性 "+m.score+" / 100｜"+m.surface+"｜距離目安 "+m.distance+"m");
 const box=$("matchMeters");box.replaceChildren();
 for(const [label,value] of [["芝",m.turf],["ダート",m.dirt],["距離相性",m.alignment]]){
  const row=document.createElement("div");row.className="match-meter";const name=document.createElement("span"),meter=document.createElement("meter"),number=document.createElement("span");name.textContent=label;meter.min=0;meter.max=100;meter.value=value;meter.setAttribute("aria-label",label+"のゲーム参考値");number.textContent=String(value);row.append(name,meter,number);box.append(row);
 }
}
function selectPair(sire,dam){
 selected.sire=sire;selected.dam=dam;
 for(const [side,sex] of [["sire","M"],["dam","F"]]){pages[side]=0;$(side+"Query").value=registry.facts(selected[side]).name;$(side+"Filter").value="all";fill(side,sex);}
 $("recommendationList").replaceChildren();refresh();
}
function recommend(side){
 const anchor=selected[side],goal=$("matchGoal").value,result=recommendPartners(registry,side,anchor,{goal}),box=$("recommendationList");box.replaceChildren();
 const title=document.createElement("p");title.textContent=GOALS[goal]+"向け｜"+result.total+"頭から上位"+result.rows.length+"頭";box.append(title);
 for(const r of result.rows){const row=document.createElement("div");row.className="match-candidate";const info=document.createElement("div"),name=document.createElement("strong"),desc=document.createElement("p"),button=document.createElement("button");name.textContent=r.name+"｜"+r.score+"/100";desc.className="notice";desc.textContent=r.surface+"・"+r.distance+"m｜血統 "+r.known+"/62枠、共通祖先 "+r.commonCount+"頭｜"+provenance[r.provenance];info.append(name,desc);button.textContent="選択";button.onclick=()=>selectPair(side==="sire"?anchor:r.id,side==="dam"?anchor:r.id);row.append(info,button);box.append(row);}
}
function matchAction(action){try{text("registryError","");action();}catch(e){text("registryError",String(e.message??e));}}
$("matchGoal").onchange=()=>{if(registry){$("recommendationList").replaceChildren();refresh();}};
$("randomPair").onclick=()=>matchAction(()=>{const p=randomPair(registry);selectPair(p.sire,p.dam);});
$("recommendDam").onclick=()=>matchAction(()=>recommend("sire"));
$("recommendSire").onclick=()=>matchAction(()=>recommend("dam"));
$("recommendRandom").onclick=()=>matchAction(()=>{const p=randomPair(registry),r=recommendPartners(registry,"sire",p.sire,{goal:$("matchGoal").value});const d=r.rows[Math.floor(Math.random()*r.rows.length)];if(!d)throw Error("候補がありません");selectPair(p.sire,d.id);});
function renderPedigree(s,d){
 const p=registry.pedigree(s,d),common=new Set(p.common),body=$("pedigreeBody");body.replaceChildren();$("ancestorFacts").replaceChildren();text("pedigreeCoverage",p.known+" / "+p.possible+" 枠が判明（レビュー用・未承認）");
 for(let row=0;row<32;row++){
  const tr=document.createElement("tr");
  for(let g=1;g<=5;g++){
   const span=2**(5-g);if(row%span)continue;const slot=p.levels[g-1][row/span],td=document.createElement("td");td.rowSpan=span;td.dataset.side=slot.side;td.dataset.generation=String(g);td.dataset.known=String(Boolean(slot.id));
   if(slot.id){const button=document.createElement("button");button.type="button";button.textContent=slot.name;button.onclick=()=>{const h=registry.facts(slot.id);const dest=$("ancestorFacts");dest.replaceChildren();const heading=document.createElement("h3");heading.textContent=h.name;dest.append(heading);const p=document.createElement("p");p.textContent=(h.birthYear??"生年不明")+"｜"+provenance[h.provenance];dest.append(p);for(const entry of sourceDetails(h)){const a=document.createElement("a");a.href=entry.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=(fieldNames[entry.field]??entry.field)+"｜"+entry.kind;const line=document.createElement("p");line.append(a);dest.append(line);}if(!sourceDetails(h).length){const note=document.createElement("p");note.textContent="確認可能な出典URLなし";dest.append(note);}};td.append(button);if(common.has(slot.id))td.classList.add("common");}
   else{td.textContent="不明";td.classList.add("unknown");}tr.append(td);
  }
  body.append(tr);
 }
}
function fill(side,sex){
 const el=$(selectId(side)),p=registry.searchPage(sex,{query:$(side+"Query").value,filter:$(side+"Filter").value,page:pages[side]});pages[side]=p.page;
 el.replaceChildren(new Option("候補から選択",""),...p.rows.map(h=>new Option(h.name+(h.birthYear?" ("+h.birthYear+")":""),h.id)));
 if(p.rows.some(h=>h.id===selected[side]))el.value=selected[side];
 else el.value="";
 text(side+"Count",p.total+"件｜"+(p.page+1)+" / "+p.pages+" ページ");$(side+"Prev").disabled=p.page===0;$(side+"Next").disabled=p.page+1>=p.pages;
 text(side+"Selected","選択中："+(registry.facts(selected[side])?.name??"未選択"));
}
function initSelection(){$("recommendationList").replaceChildren();$("matchGoal").value="balanced";for(const [side,sex] of [["sire","M"],["dam","F"]]){pages[side]=0;$(side+"Query").value="";$(side+"Filter").value="all";selected[side]=registry.searchPage(sex).rows[0]?.id??null;fill(side,sex);}refresh();}
$("registryFile").onchange=async()=>{const token=++loadToken;registry=null;invalidateBirth();$("registryPair").hidden=true;text("registryError","");text("registryStatus","読み込み中");try{const file=$("registryFile").files[0];if(!file||file.size>30000000)throw Error("30MB以下のレビュー用JSONを選択してください");const candidate=openReviewRegistry(JSON.parse(await file.text()));if(token!==loadToken)return;registry=candidate;text("registryStatus",registry.count+"件｜牡 "+registry.counts.M+"・牝 "+registry.counts.F+"・せん "+registry.counts.G+"｜公開未承認");initSelection();$("registryPair").hidden=false;}catch(e){if(token!==loadToken)return;text("registryStatus","読み込み失敗");text("registryError",String(e.message??e));}};
for(const [side,sex] of [["sire","M"],["dam","F"]]){
 const reset=()=>{if(!registry)return;pages[side]=0;fill(side,sex);};
 $(side+"Query").oninput=reset;$(side+"Filter").onchange=reset;
 $(side+"Prev").onclick=()=>{pages[side]=Math.max(0,pages[side]-1);fill(side,sex);};
 $(side+"Next").onclick=()=>{pages[side]++;fill(side,sex);};
 $(selectId(side)).onchange=()=>{if(!$(selectId(side)).value)return;selected[side]=$(selectId(side)).value;$("recommendationList").replaceChildren();text(side+"Selected","選択中："+registry.facts(selected[side]).name);refresh();};
}
for(const id of ["registryName","registrySeed"])$(id).oninput=invalidateBirth;
$("registryBirth").onclick=()=>{try{invalidateBirth();text("registryError","");const p=registry.pairing(selected.sire,selected.dam),raw=$("registrySeed").value;if(!/^\d+$/.test(raw)||Number(raw)>4294967295)throw Error("シードは0～4294967295の整数");bornRun=createRun(p.sire,p.dam,{seed:Number(raw),name:$("registryName").value,lookup:registry.lookup});text("registryBirthTitle",bornRun.foal.name+" 誕生");$("registryBirthArt").innerHTML=horsePortrait(horseAppearance(bornRun.foal.id),birthAssets);$("registryBirthRare").hidden=!birthDiagnosis(bornRun.foal).exceptional;renderBirthReport($("registryBirthReport"),bornRun.foal);$("registryBirthCard").hidden=false;$("registryBirthCard").scrollIntoView({block:"start"});}catch(e){invalidateBirth();text("registryError",String(e.message??e));}};
$("registryPrepare").onclick=()=>{try{if(!bornRun)throw Error("先に産駒を誕生させてください");renderPreparationReport($("registryPreparationReport"),bornRun);prepared=true;$("registryPreparation").hidden=false;$("registryPreparation").scrollIntoView({block:"start"});}catch(e){text("registryError",String(e.message??e));}};
$("registryRun").onclick=()=>{try{text("registryError","");if(!bornRun||!prepared)throw Error("先に育成準備を確認してください");const run=bornRun;renderLifeReport($("registryLifeReport"),run);$("registryLifeDetails").open=false;text("registrySummary",resultText(run)+"｜能力モデル "+registry.profileVersion);$("registryHistory").replaceChildren(...run.career.history.map(r=>{const tr=document.createElement("tr");for(const v of [r.age+"歳 "+r.month+"月",raceLabel(r),r.finish+"着"]){const td=document.createElement("td");td.textContent=v;tr.append(td);}return tr;}));$("registryResult").hidden=false;$("registryResult").scrollIntoView({block:"start"});}catch(e){$("registryResult").hidden=true;text("registryError",String(e.message??e));}};
