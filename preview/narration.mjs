import {raceLabel,isMajor} from "./model.mjs";
import {themeFor} from "./event-themes.mjs";
// Final results are factual game records. Rival names and straight-line battles are explicitly illustrative broadcast fiction.
const pick=(list,r)=>list[((Number.isInteger(r.week)?r.week:0)+(Number.isInteger(r.popularity)?r.popularity:0))%list.length];
export function raceNarration(r,phase,{horse="",mode="impact",speed=1,enabled=true}={}){
 if(!r||!enabled||speed>=8||mode==="simple")return "";
 const name=horse||"この馬",label=raceLabel(r),theme=themeFor(r);
 const rivals=["グランヴェール","ミッドナイトベル","ルミナスロード","ヴァリアントスター","ノーブルクレスト","アステルリッジ"].filter(x=>x!==name),rival=pick(rivals,r);
 if(phase==="preview-dark")return pick(["その一戦に、すべてを懸ける。","夢の続きが、今、始まる。","譲れない舞台が、ここにある。"],r);
 if(phase==="intro")return (theme?theme.line+"。":"いよいよ大一番。")+label+"、まもなく発走！";
 if(phase==="start")return label+"、"+(Number.isInteger(r.fieldSize)?r.fieldSize+"頭が":"各馬が")+"スタートしました！";
 if(phase==="stretch")return mode==="standard"?"さあ最後の直線、各馬ゴールへ！":pick(["さあ最後の直線！ "+name+"、ここからが勝負だ！","直線に向いた！ "+name+"、最後の力を振り絞れ！","各馬スパート！ "+name+"、ゴールへ向かって駆け抜ける！"],r);
 if(phase==="red-rise")return pick(["外から"+rival+"も迫ってくる！ "+name+"、ここからが勝負！",rival+"も懸命に追う！ 譲れない攻防！","最後の直線、"+rival+"も脚を伸ばしてくる！"],r);
 if(phase==="gold-rise")return pick([name+"、負けるな！ 最後のひと伸び！","さあ、どの馬が抜け出すのか！","ゴールが迫る！ 勝負の行方は！"],r);
 if(phase==="charge")return "ゴール目前！ 最後まで目が離せない！";
 if(phase==="finish")return "ゴールイン！";
 if(phase==="result"){
  if(r.finish===1){
   const top=["G1","Jpn1"].includes(r.grade);
   const gap=r.finishGapSeconds;
   if(Number.isFinite(gap)&&gap>=.01&&gap<=.05)return name+"、僅差を制して優勝！";
   if(r.popularity>=8)return "大波乱！ "+name+"！ "+r.popularity+"番人気から堂々の勝利！";
   if(top&&r.international)return name+"！ 海を越えて、世界の頂点へ！ 海外G1制覇！";
   return name+"！ "+(isMajor(r)?label+"制覇！ 栄冠をつかみました！":"先頭でゴールイン！ 見事な勝利です！");
  }
  if(r.finish===2&&Number.isFinite(r.marginSeconds)&&r.marginSeconds>=.01&&r.marginSeconds<=.05)return name+"、わずかな差で2着。";
  return name+"、"+r.finish+"着でゴール。";
 }
 return "";
}
export function milestoneNarration(frame,horse,{enabled=true,speed=1,mode="impact"}={}){
 if(!enabled||speed>=8||mode==="simple")return "";
 const lines={"PHOTO CONFIRMED":"写真判定の末、勝利が確定！","CROWN FINALE":"三つの冠、忘れられない軌跡。","FIRST G1":"初めてのG1級制覇。","BLOODLINE AWAKENING":"受け継いだ血統が、今、花開く。","EXCEPTIONAL TALENT":"規格外の才能、新たな伝説へ。","TRIPLE CROWN":"三冠達成！","WORLD CHAMPION":"世界の頂点へ。"};
 return Object.hasOwn(lines,frame?.tag)?(horse?horse+"、":"")+lines[frame.tag]:"";
}
