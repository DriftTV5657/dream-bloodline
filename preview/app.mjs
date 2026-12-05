import {FIXTURES,SPEEDS,ROUTE_LABELS,isMajor,raceLabel,createRun,chooseRunRoute,timeline,resultText} from "./model.mjs";
import {SAVE_KEY,ACHIEVEMENTS,emptySave,decodeSave,encodeSave,mergeSaves,saveRun,parentPool,pedigreeLookup,favorite,breedRegister,setTitle,unlocked,collectionView} from "./save.mjs";
const $=id=>document.getElementById(id);
let saved=emptySave(),storageBlocked=false,collectionTab="all";
try{const raw=localStorage.getItem(SAVE_KEY);if(raw)saved=decodeSave(raw);}catch{storageBlocked=true;}
function commit(next){if(storageBlocked)throw Error("検証版セーブを読み込めないため保存停止中です。元データは上書きしません。");localStorage.setItem(SAVE_KEY,encodeSave(next));saved=next;refreshTitle();}
function refreshTitle(){text("playerTitle",saved.title?"称号："+ACHIEVEMENTS[saved.title][0]:"称号未設定");}
function refreshParents(){fill("M");fill("F");}
function safe(action){try{action();text("error","");}catch(e){text("error",String(e.message??e));}}
function resultButtons(){const h=saved.collection.horses.find(h=>h.id===run?.foal.id);$("favoriteResult").disabled=!h;$("breedResult").disabled=!h||h.status==="breeding";text("favoriteResult",h&&saved.favorites.includes(h.id)?"★ お気に入り解除":"☆ お気に入り");text("breedResult",h?.status==="breeding"?"繁殖登録済み":"繁殖登録");}
function renderCollection(){
 const earned=unlocked(saved),all=saved.collection.horses;
 text("collectionStats","生産 "+all.length+"頭｜殿堂 "+all.filter(h=>h.hall).length+"頭｜実績 "+earned.length+"/"+Object.keys(ACHIEVEMENTS).length);
 selectOptions("titleSelect",[["","称号なし"],...earned.map(id=>[id,ACHIEVEMENTS[id][0]])],saved.title??"");
 const list=$("collectionList");list.replaceChildren();
 if(collectionTab==="achievements"){for(const [id,[name,desc,hidden]] of Object.entries(ACHIEVEMENTS)){const div=document.createElement("p"),has=earned.includes(id);div.textContent=(has?"✓ ":"🔒 ")+(hidden&&!has?"？？？":name+" ― "+desc);list.append(div);}return;}
 const horses=collectionView(saved,collectionTab,$("collectionSearch").value);
 if(!horses.length){list.textContent="該当する産駒はいません。";return;}
 for(const h of horses){const card=document.createElement("article");card.className="horse-card";const title=document.createElement("h3");title.textContent=h.name+" "+(h.sex==="M"?"牡":"牝")+"｜第"+h.generation+"世代"+(h.hall?" ★殿堂":"");const info=document.createElement("p");const lookup=pedigreeLookup(saved);info.textContent=(lookup(h.sireId)?.name??h.sireId)+" × "+(lookup(h.damId)?.name??h.damId)+"｜"+h.career.starts+"戦"+h.career.wins+"勝｜G1級 "+h.career.g1Wins+"勝";card.append(title,info);
 const actions=document.createElement("div");actions.className="actions";
 const btn=(label,handler)=>{const b=document.createElement("button");b.textContent=label;b.onclick=()=>safe(handler);actions.append(b);};
 btn(saved.favorites.includes(h.id)?"★ 解除":"☆ お気に入り",()=>{commit(favorite(saved,h.id));renderCollection();});
 if(h.status!=="breeding")btn("繁殖登録",()=>{commit(breedRegister(saved,h.id));refreshParents();renderCollection();});
 else btn("配合に使う",()=>{$("collectionPanel").hidden=true;$("setup").hidden=false;const id=h.sex==="M"?"sire":"dam";$(id+"Search").value="";fill(h.sex);$(id).value=h.id;});
 const detail=document.createElement("details"),summary=document.createElement("summary");summary.textContent="全戦績";detail.append(summary);
 for(const r of h.history){const p=document.createElement("p");p.textContent=r.age+"歳 "+r.month+"月 "+r.grade+" "+raceLabel(r)+" "+r.finish+"着（"+r.popularity+"人気）";detail.append(p);}
 card.append(actions,detail);list.append(card);}
}
function openCollection(){stop();$("setup").hidden=$("result").hidden=true;$("collectionPanel").hidden=false;renderCollection();}

let run=null,items=[],cursor=0,timer=null,speed=1,paused=false,waiting=false,pending=null,manual=false,chosen=false,fx=true,context=null,bgmTimer=null,bgmIndex=0;
const names=["ドリームノヴァ","ルミナスゲート","ブルームレガシー","アステルリーフ","ミラージュウィンド","ノーブルアーク"];
const rand=a=>a[Math.floor(Math.random()*a.length)];
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const text=(id,value)=>{$(id).textContent=value;};
function selectOptions(id,rows,selected){const el=$(id);el.replaceChildren(...rows.map(([v,label])=>new Option(label,v)));if(rows.some(r=>r[0]===selected))el.value=selected;}
function fill(sex){const id=sex==="M"?"sire":"dam",q=$(id+"Search").value.toLowerCase();selectOptions(id,parentPool(saved).filter(h=>h.sex===sex&&h.name.toLowerCase().includes(q)).map(h=>[h.id,h.name]),$(id).value);}
function parents(){return [parentPool(saved).find(h=>h.id===$("sire").value),parentPool(saved).find(h=>h.id===$("dam").value)];}
function shuffle(recommended){const pairs=parentPool(saved).filter(h=>h.sex==="M").flatMap(s=>parentPool(saved).filter(h=>h.sex==="F").map(d=>[s,d]));const eligible=recommended?pairs.filter(([s,d])=>Math.abs(s.optimalDistance-d.optimalDistance)<=500&&Math.max(Math.min(s.traits.turf,d.traits.turf),Math.min(s.traits.dirt,d.traits.dirt))>=70):pairs;const [s,d]=rand(eligible.length?eligible:pairs);$("sireSearch").value=$("damSearch").value="";fill("M");fill("F");$("sire").value=s.id;$("dam").value=d.id;}
function initAudio(){try{const C=window.AudioContext||window.webkitAudioContext;if(C){context??=new C();context.resume().catch(()=>{});}}catch{}}
function tone(freq,duration,volume,kind="sine"){if(!context||context.state!=="running"||volume<=0)return;const o=context.createOscillator(),g=context.createGain(),t=context.currentTime;o.type=kind;o.frequency.value=freq;g.gain.setValueAtTime(Math.min(.1,volume),t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g).connect(context.destination);o.start(t);o.stop(t+duration);}
function chime(win){if(!$("sfxOn").checked)return;const v=Number($("sfxVolume").value)/100*.09;tone(win?880:330,.22,v,"triangle");if(win)tone(1320,.45,v);}
function bgm(){clearInterval(bgmTimer);if(paused||waiting||$("live").hidden||!$("bgmOn").checked)return;bgmTimer=setInterval(()=>{const notes=[220,277.18,329.63,440,329.63,277.18];tone(notes[bgmIndex++%notes.length],.6,Number($("bgmVolume").value)/100*.035);},680);}
function cancelVoice(){try{window.speechSynthesis?.cancel();}catch{}}
function speak(message){if(!$("voiceOn").checked||speed>=8||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;try{cancelVoice();const u=new SpeechSynthesisUtterance(message);u.lang="ja-JP";u.rate=Math.min(2,1+speed*.12);u.volume=Number($("voiceVolume").value)/100;window.speechSynthesis.speak(u);}catch{}}
function stop(){clearTimeout(timer);timer=null;clearInterval(bgmTimer);cancelVoice();}
function fail(e){stop();text("error",String(e?.message??e));$("setup").hidden=false;$("live").hidden=$("result").hidden=true;}
function stage(tag,title,detail,cls=""){text("stageTag",tag);text("stageTitle",title);text("stageDetail",detail);$("stage").className="stage"+(cls?" "+cls:"");}
function append(message){const div=document.createElement("div");div.textContent=message;$("log").prepend(div);}
function eventText(e){return ({ "local-transfer":"地方競馬へ移籍","injury":e.careerEnding?"故障により引退":"故障・休養へ","spell-start":"放牧・調整開始","spell-end":"復帰調教完了","entry-excluded":"出走除外・次走を再検討","priority-earned":"優先出走権を獲得","retirement":"引退"})[e.type]??e.type;}
function schedule(ms){clearTimeout(timer);if(!paused&&!waiting)timer=setTimeout(step,Math.max(30,ms/speed));}
function showRace(r){pending=null;$("push").hidden=true;stage(r.grade,raceLabel(r),r.age+"歳 "+r.month+"月｜"+r.popularity+"番人気 → "+r.finish+"着｜上3F "+r.last3F.toFixed(1)+"秒",fx&&isMajor(r)?(r.finish===1?"major win":"major"):"");append(r.age+"歳 "+r.month+"月 "+raceLabel(r)+" "+r.finish+"着");if(isMajor(r)){chime(r.finish===1);speak(raceLabel(r)+"、"+run.foal.name+"、"+(r.finish===1?"優勝！":r.finish+"着"));}schedule(isMajor(r)?1600:650);}
function step(){if(paused||waiting)return;if(pending){showRace(pending);return;}const item=items[cursor++];if(!item){finish();return;}text("progress",Math.min(cursor,items.length)+" / "+items.length);
 if(item.kind==="route"){if(manual&&!chosen){waiting=true;stop();$("routePanel").hidden=false;selectOptions("route",Object.entries(ROUTE_LABELS).filter(([key])=>key!=="filly"||run.foal.sex==="F"),run.career.routeDecision?.route??"auto");const past=run.career.history.filter(r=>r.age===2);text("routeInfo","2歳戦績 "+past.length+"戦"+past.filter(r=>r.finish===1).length+"勝。今後の目標を選択してください。");stage("陣営会議","今後の路線","2歳時の戦績をもとに方針を決定");return;}schedule(100);return;}
 if(item.kind==="event"){append(eventText(item));stage("競走生活",eventText(item),"");schedule(450);return;}
 if(fx&&isMajor(item)&&speed<8){pending=item;stage("次回予告",raceLabel(item),item.grade+"｜"+item.popularity+"番人気","major");$("push").hidden=false;chime(false);schedule(1250);return;}showRace(item);
}
function start(newRun,ask){stop();run=newRun;manual=ask;chosen=!ask;items=timeline(run);cursor=0;paused=waiting=false;pending=null;$("setup").hidden=$("result").hidden=true;$("live").hidden=false;$("routePanel").hidden=$("push").hidden=true;$("log").replaceChildren();text("liveName",run.foal.name);text("pause","一時停止");text("progress","0 / "+items.length);stage("新たな命","競走生活スタート","父 "+run.sire.name+" × 母 "+run.dam.name);initAudio();bgm();schedule(400);}
function finish(){stop();pending=null;waiting=false;$("live").hidden=true;$("result").hidden=false;const c=run.career;text("summary",resultText(run));const reasons={stud:"種牡馬入り",breeding:"繁殖牝馬入り",decline:"能力の衰え",age:"年齢上限",injury:"故障","local-decline":"地方での衰え","local-no-win":"地方未勝利",soundness:"身体的な負担","no-win":"未勝利"};text("retirement","引退理由："+(reasons[c.retirementReason]??c.retirementReason));try{commit(saveRun(saved,run));}catch(e){text("error","結果を保存できません："+e.message);}const h=saved.collection.horses.find(h=>h.id===run.foal.id);text("achievements","獲得実績："+(h?.achievements??c.achievements).map(id=>ACHIEVEMENTS[id]?.[0]??id).join(" / "));resultButtons();$("results").replaceChildren(...c.history.map(r=>{const tr=document.createElement("tr");for(const v of [r.age+"歳"+r.month+"月",r.grade+" "+raceLabel(r),r.popularity+"人気",r.finish+"着",r.time.toFixed(2),r.last3F.toFixed(1)]){const td=document.createElement("td");td.textContent=v;tr.append(td);}return tr;}));}
$("sireSearch").oninput=()=>fill("M");$("damSearch").oninput=()=>fill("F");$("random").onclick=()=>shuffle(false);$("recommend").onclick=()=>shuffle(true);$("rename").onclick=()=>{$("name").value=rand(names);};
$("run").onclick=()=>{try{text("error","");const [s,d]=parents();if(!s||!d)throw Error("父馬と母馬を選択してください");let value=seed();while(saved.collection.horses.some(h=>h.id==="preview-"+value.toString(16)))value=seed();start(createRun(s,d,{seed:value,name:$("name").value,lookup:pedigreeLookup(saved)}),$("routeMode").value==="manual");}catch(e){fail(e);}};
$("routeConfirm").onclick=()=>{try{run=chooseRunRoute(run,$("route").value);items=timeline(run);cursor=items.findIndex(e=>e.kind==="route")+1;chosen=true;waiting=false;paused=false;$("routePanel").hidden=true;bgm();schedule(100);}catch(e){fail(e);}};
$("push").onclick=()=>{if(pending&&!paused&&!waiting){clearTimeout(timer);showRace(pending);}};
$("pause").onclick=()=>{if(waiting)return;paused=!paused;text("pause",paused?"再開":"一時停止");if(paused)stop();else{bgm();schedule(100);}};
$("speed").onclick=()=>{speed=SPEEDS[(SPEEDS.indexOf(speed)+1)%SPEEDS.length];text("speed","速度 ×"+speed);if(speed===8)cancelVoice();if(!paused&&!waiting)schedule(100);};
$("fx").onclick=()=>{fx=!fx;text("fx","演出 "+(fx?"ON":"OFF"));if(!fx&&pending&&!paused&&!waiting){clearTimeout(timer);showRace(pending);}};
$("skip").onclick=()=>{if(manual&&!chosen&&items.some(e=>e.kind==="route")){clearTimeout(timer);pending=null;$("push").hidden=true;cursor=items.findIndex(e=>e.kind==="route");paused=waiting=false;text("pause","一時停止");step();}else finish();};
$("bgmOn").onchange=()=>{initAudio();bgm();};$("voiceOn").onchange=()=>{if(!$("voiceOn").checked)cancelVoice();};
$("replay").onclick=()=>start(run,false);
$("retry").onclick=()=>{stop();$("result").hidden=true;$("setup").hidden=false;$("name").focus();};
$("back").onclick=()=>{stop();$("result").hidden=true;$("setup").hidden=false;};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(resultText(run)+"（開発検証版）");text("error","コピーしました");}catch{ text("error","コピーできませんでした");}};
$("share").onclick=()=>window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(resultText(run)+"（架空馬・開発検証版）"),"_blank","noopener,noreferrer");
$("png").onclick=()=>{const c=document.createElement("canvas");c.width=1000;c.height=520;const g=c.getContext("2d");g.fillStyle="#12372d";g.fillRect(0,0,1000,520);g.strokeStyle="#b49555";g.lineWidth=8;g.strokeRect(22,22,956,476);g.fillStyle="#fff8e8";g.textAlign="center";g.font="30px sans-serif";g.fillText("DREAM BLOODLINE / 開発検証版",500,100);g.font="bold 48px sans-serif";g.fillText(run.foal.name,500,200,900);g.font="32px sans-serif";g.fillText(run.career.starts+"戦 "+run.career.wins+"勝",500,290);g.fillText("G1・Jpn1 "+run.career.g1Wins+"勝",500,350);g.font="22px sans-serif";g.fillText("架空馬によるシミュレーション",500,440);c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="dream-bloodline-preview.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},"image/png");};
fill("M");fill("F");

$("collectionTop").onclick=openCollection;$("collectionResult").onclick=openCollection;
$("collectionClose").onclick=()=>{$("collectionPanel").hidden=true;$("setup").hidden=false;refreshParents();};
$("favoriteResult").onclick=()=>safe(()=>{commit(favorite(saved,run.foal.id));resultButtons();});
$("breedResult").onclick=()=>safe(()=>{commit(breedRegister(saved,run.foal.id));resultButtons();refreshParents();});
for(const b of document.querySelectorAll("[data-collection]"))b.onclick=()=>{collectionTab=b.dataset.collection;renderCollection();};
$("collectionSearch").oninput=renderCollection;
$("titleSelect").onchange=()=>safe(()=>{commit(setTitle(saved,$("titleSelect").value));renderCollection();});
$("exportSave").onclick=()=>safe(()=>{const blob=new Blob([encodeSave(saved)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="dream-bloodline-preview-save.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$("importSave").onclick=()=>$("importFile").click();
$("importFile").onchange=async()=>{const f=$("importFile").files?.[0];$("importFile").value="";if(!f)return;try{if(f.size>20000000)throw Error("ファイルが大きすぎます");const incoming=decodeSave(await f.text());commit(mergeSaves(saved,incoming));refreshParents();renderCollection();text("error","セーブを統合しました");}catch(e){text("error","読み込み失敗："+e.message);}};
refreshTitle();if(storageBlocked)text("error","検証版セーブを読み込めません。元データを保持し、保存を停止しています。");
