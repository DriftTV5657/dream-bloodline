// Birth presentation only. No random draws, no career inspection, no alteration of foal traits.
const growth={early:"早熟",earlyNormal:"早め",lateNormal:"遅め",late:"晩成"};
const band=v=>v>=85?"非常に高い":v>=70?"高め":v>=50?"標準的":"伸びしろあり";
export function birthDiagnosis(foal){
 const t=foal.traits;
 const surface=t.turf-t.dirt>=10?"芝寄り":t.dirt-t.turf>=10?"ダート寄り":"両対応の可能性";
 const distance=foal.optimalDistance,range=distance<=1300?"短距離":distance<=1700?"マイル":distance<=2500?"中距離":"長距離";
 return {sex:foal.sex==="M"?"牡馬":"牝馬",growth:growth[foal.growthType]??"不明",surface,range,distance,traits:[["スピード",band(t.speed)],["スタミナ",band(t.stamina)],["パワー",band(t.power)],["体質",band(t.durability)],["気性・操縦性",band(t.temperament)]],exceptional:foal.mutation==="exceptional"};
}
export function birthFrames(run,{enabled=true,speed=1,mode="impact"}={}){
 const d=birthDiagnosis(run.foal);
 const reveal={tag:"NEW LIFE",title:run.foal.name+" 誕生",detail:d.sex+"｜"+d.growth+"｜"+d.surface+"｜"+d.range+"向きの可能性",cls:"birth birth-reveal",art:"birth",cue:"birth",ms:1600};
 if(!enabled||speed>=8||mode==="simple")return [];
 const out=[{tag:"DREAM BLOODLINE",title:"新たな命へ",detail:run.sire.name+" × "+run.dam.name,cls:"birth birth-pair",art:"pedigree",cue:"bloodline",ms:1500},reveal];
 if(d.exceptional&&mode!=="standard")out.push({tag:"A RARE BEGINNING",title:"特別な気配",detail:"類まれな素質の兆し。未来の勝利はまだ約束されていない。",cls:"birth birth-rare",art:"birth",cue:"birth-rare",ms:1800});
 out.push({tag:"FIRST STEPS",title:"幼駒の能力診断",detail:d.growth+"｜"+d.surface+"｜距離目安 "+d.distance+"m",cls:"birth birth-diagnosis",art:"birth",cue:"none",ms:1800});
 return out;
}
export function renderBirthReport(container,foal){
 const d=birthDiagnosis(foal),doc=container.ownerDocument;container.replaceChildren();
 const summary=doc.createElement("p");summary.textContent=d.sex+"｜"+d.growth+"｜"+d.surface+"｜"+d.range+"（"+d.distance+"m目安）";container.append(summary);
 const table=doc.createElement("dl");table.className="birth-traits";
 for(const [label,value] of d.traits){const dt=doc.createElement("dt"),dd=doc.createElement("dd");dt.textContent=label;dd.textContent=value;table.append(dt,dd);}
 container.append(table);
 const note=doc.createElement("p");note.className="notice";note.textContent="ゲーム内の潜在能力から得た目安。実際の成長・競走結果は未確定。路線は2歳終了時にも選択できます。";container.append(note);
}
